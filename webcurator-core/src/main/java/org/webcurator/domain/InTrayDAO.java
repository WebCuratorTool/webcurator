/*
 *  Copyright 2006 The National Library of New Zealand
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */
package org.webcurator.domain;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.hibernate.Hibernate;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.query.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;
import org.webcurator.core.notification.AgencyInTrayResource;
import org.webcurator.core.notification.InTrayResource;
import org.webcurator.core.notification.MessageType;
import org.webcurator.core.notification.UserInTrayResource;
import org.webcurator.domain.model.auth.Privilege;
import org.webcurator.domain.model.auth.RolePrivilege;
import org.webcurator.domain.model.auth.User;
import org.webcurator.domain.model.core.Notification;
import org.webcurator.domain.model.core.Task;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Persistence methods commonly used by the In-tray
 * @author bprice
 */
@Transactional
public class InTrayDAO {

    private Log log = LogFactory.getLog(InTrayDAO.class);
    
    private TransactionTemplate txTemplate = null;

    @Autowired
    private EntityManager entityManager;

    public InTrayDAO() {

    }

    public void setTxTemplate(TransactionTemplate txTemplate) {
        this.txTemplate = txTemplate;
    }

    public void saveOrUpdate(final Object aObject) {
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try { 
                            log.debug("Before Saving of Object");
                            currentSession().saveOrUpdate(aObject);
                            log.debug("After Saving Object");
                        }
                        catch(Exception ex) {
                            log.warn("Setting Rollback Only",ex);
                            ts.setRollbackOnly();
                        }
                        return null;
                    }
                }
        );    
    }
    
    public Pagination getNotifications(Long userOid, int pageNum, int pageSize) {

        Session session = currentSession();
        Query<Notification> query = session.createNamedQuery(Notification.QRY_GET_USER_NOTIFICATIONS, Notification.class);
        Query<Long> cntQuery = session.createNamedQuery(Notification.QRY_CNT_USER_NOTIFICATIONS, Long.class);
        query.setParameter("recipientOid", userOid, Long.class);
        cntQuery.setParameter("recipientOid", userOid, Long.class);

        return new Pagination(cntQuery, query, pageNum, pageSize);

    }

    public long countNotifications(final Long userOid) {

        Query<Long> query = currentSession().createQuery("select count(*) from Notification n where n.recipientOid = :userOid ", Long.class);
        query.setParameter("userOid", userOid, Long.class);

        return ((Number) query.uniqueResult()).longValue();
    }
    
    public void delete(final Object obj) {
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try {
                            log.debug("Before Delete of Object");
                            currentSession().remove(obj);
                            log.debug("After Delete of Object");
                        }
                        catch (DataAccessException e) {
                            log.warn("Setting Rollback Only",e);
                            ts.setRollbackOnly();
                            throw e;
                        }
                        return null;
                    }
                }
        );    
    }

    public Object load(Class clazz, Long oid) {
        return currentSession().getReference(clazz,oid);
    }

    public InTrayResource populateOwner(final InTrayResource wctResource) {

        Object object = currentSession().getReference(wctResource.getResourceType(), wctResource.getOid());
        if (wctResource instanceof UserInTrayResource) {
            UserInTrayResource uitr = (UserInTrayResource) object;
            Hibernate.initialize(uitr.getOwningUser());
            Hibernate.initialize(uitr.getOwningUser().getAgency());
            return uitr;
        } else if (wctResource instanceof AgencyInTrayResource) {
            AgencyInTrayResource aitr = (AgencyInTrayResource) object;
            Hibernate.initialize(aitr.getOwningAgency());
            return aitr;
        }
        return null;
    }

    public Pagination getTasks(final User user, final List<RolePrivilege> privs, final int pageNum, final int pageSize) {

        CriteriaBuilder cb = currentSession().getCriteriaBuilder();
        CriteriaQuery<Task> query = cb.createQuery(Task.class);
        CriteriaQuery<Long> cntQuery = cb.createQuery(Long.class);
        Root<Task> root = query.from(Task.class);
        Root<Task> cntRoot = cntQuery.from(Task.class);
        query.select(root);
        cntQuery.select(cb.count(cntRoot));


        List<Predicate> disjunction = new ArrayList<>();
        List<Predicate> cntDisjunction = new ArrayList<>();
        for (RolePrivilege userPriv : privs) {
            disjunction.add(cb.equal(root.get("privilege"), userPriv.getPrivilege()));
            cntDisjunction.add(cb.equal(cntRoot.get("privilege"), userPriv.getPrivilege()));
        }
        disjunction.add(cb.equal(root.get("assigneeOid"), user.getOid()));
        cntDisjunction.add(cb.equal(cntRoot.get("assigneeOid"), user.getOid()));
        Predicate privsPredicate = cb.or(disjunction.toArray(new Predicate[disjunction.size()]));
        Predicate cntPrivsPredicate = cb.or(cntDisjunction.toArray(new Predicate[cntDisjunction.size()]));

        Predicate agencyPredicate = cb.equal(root.get("agency").get("oid"), user.getAgency().getOid());
        Predicate cntAgencyPredicate = cb.equal(cntRoot.get("agency").get("oid"), user.getAgency().getOid());

        Predicate whereClause = cb.and(privsPredicate, agencyPredicate);
        Predicate cntWhereClause = cb.and(cntPrivsPredicate, cntAgencyPredicate);
        query.where(whereClause);
        cntQuery.where(cntWhereClause);

        query.orderBy(cb.desc(root.get("sentDate")));

        return new Pagination(currentSession().createQuery(cntQuery), currentSession().createQuery(query), pageNum, pageSize);
    }

    public long countTasks(final User user, final List<RolePrivilege> privs) {

        CriteriaBuilder cb = currentSession().getCriteriaBuilder();
        CriteriaQuery<Long> query = cb.createQuery(Long.class);
        Root<Task> root = query.from(Task.class);
        query.select(cb.count(root));

        List<Predicate> disjunction = new ArrayList<>();
        for (RolePrivilege userPriv : privs) {
            disjunction.add(cb.equal(root.get("privilege"), userPriv.getPrivilege()));
        }
        disjunction.add(cb.equal(root.get("assigneeOid"), user.getOid()));
        Predicate privsPredicate = cb.or(disjunction.toArray(new Predicate[disjunction.size()]));

        Predicate agencyPredicate = cb.equal(root.get("agency").get("oid"), user.getAgency().getOid());

        Predicate whereClause = cb.and(privsPredicate, agencyPredicate);
        query.where(whereClause);

        Long count = (Long) currentSession().createQuery(query).uniqueResult();

        return count;
    }
    
    public Task getTask(final Long aResourceOid, final String aResourceType, final String aTaskType) {

        CriteriaBuilder cb = currentSession().getCriteriaBuilder();
        CriteriaQuery<Task> query = cb.createQuery(Task.class);
        Root<Task> root = query.from(Task.class);
        query.select(root);

        Predicate resourceOidPredicate = cb.equal(root.get("resourceOid"), aResourceOid);
        Predicate resourceTypePredicate = cb.equal(root.get("resourceType"), aResourceType);
        Predicate messageTypePredicate = cb.equal(root.get("messageType"), aTaskType);

        Predicate whereClause = cb.and(resourceOidPredicate, resourceTypePredicate, messageTypePredicate);
        query.where(whereClause);

        return currentSession().createQuery(query).uniqueResult();
    }
    
    @SuppressWarnings("unchecked")
    public List<Task> getTasks(final Long aResourceOid, final String aResourceType, final String aTaskType) {

        CriteriaBuilder cb = currentSession().getCriteriaBuilder();
        CriteriaQuery<Task> query = cb.createQuery(Task.class);
        Root<Task> root = query.from(Task.class);
        query.select(root);

        Predicate resourceOidPredicate = cb.equal(root.get("resourceOid"), aResourceOid);
        Predicate resourceTypePredicate = cb.equal(root.get("resourceType"), aResourceType);
        Predicate messageTypePredicate = cb.equal(root.get("messageType"), aTaskType);

        Predicate whereClause = cb.and(resourceOidPredicate, resourceTypePredicate, messageTypePredicate);
        query.where(whereClause);

        return currentSession().createQuery(query).list();
    }

    public void claimTask(User user, final Task task) {
        task.setPrivilege(null);
        task.setAssigneeOid(user.getOid());
        
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try {
                            log.debug("Before Save of Object");
                            currentSession().persist(task);
                            log.debug("After Save of Object");
                        }
                        catch (DataAccessException e) {
                            log.warn("Setting Rollback Only",e);
                            ts.setRollbackOnly();
                            throw e;
                        }
                        return null;
                    }
                }
        );   
        
    }
    
    public void unclaimTask(User user, final Task task) {
        if (task.getMessageType().equals(MessageType.TARGET_INSTANCE_ENDORSE)) {
        	task.setPrivilege(Privilege.ENDORSE_HARVEST);
        }
        else if (task.getMessageType().equals(MessageType.TASK_APPROVE_TARGET)) {
        	task.setPrivilege(Privilege.APPROVE_TARGET);
        }
        else if (task.getMessageType().equals(MessageType.TARGET_INSTANCE_ARCHIVE)) {
        	task.setPrivilege(Privilege.ARCHIVE_HARVEST);
        }
        else if (task.getMessageType().equals(MessageType.TASK_SEEK_PERMISSON)) {
        	task.setPrivilege(Privilege.CONFIRM_PERMISSION);
        }
        
        task.setAssigneeOid(null);
        
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try {
                            log.debug("Before Save of Object");
                            currentSession().persist(task);
                            log.debug("After Save of Object");
                        }
                        catch (DataAccessException e) {
                            log.warn("Setting Rollback Only",e);
                            ts.setRollbackOnly();
                            throw e;
                        }
                        return null;
                    }
                }
        );   
        
    }
    
    public long countTasks(final String messageType, final InTrayResource wctResource) {
        CriteriaBuilder cb = currentSession().getCriteriaBuilder();
        CriteriaQuery<Long> query = cb.createQuery(Long.class);
        Root<Task> root = query.from(Task.class);
        query.select(cb.count(root));

        Predicate messageTypePredicate = cb.equal(root.get("messageType"), messageType);
        Predicate resourceOidPredicate = cb.equal(root.get("resourceOid"), wctResource.getOid());
        Predicate resourceTypePredicate = cb.equal(root.get("resourceType"), wctResource.getResourceType());

        Predicate whereClause = cb.and(messageTypePredicate, resourceOidPredicate, resourceTypePredicate);
        query.where(whereClause);

        return currentSession().createQuery(query).uniqueResult();
    }

	public void deleteNotificationsByUser(final Long userOid) {
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try {
                            log.debug("Before Deleting all Notifications");
                            
                            String hqlDelete = "delete Notification n where n.recipientOid = :recipientOid";
                            int deletedEntities = currentSession().createQuery( hqlDelete )
                                    .setParameter( "recipientOid", userOid , Long.class)
                                    .executeUpdate();
                            
                            //getHibernateTemplate().delete(obj);
                            log.debug("After Deleting "+deletedEntities+" Notifications");
                        }
                        catch (DataAccessException e) {
                            log.warn("Setting Rollback Only",e);
                            ts.setRollbackOnly();
                            throw e;
                        }
                        return null;
                    }
                }
        ); 
		
	}
    
	public void deleteAllTasks() {
        txTemplate.execute(
                new TransactionCallback() {
                    public Object doInTransaction(TransactionStatus ts) {
                        try {
                            log.debug("Before Deleting all Tasks");
                            
                            String hqlDelete = "delete Task t";
                            int deletedEntities = currentSession().createQuery( hqlDelete )
                                    .executeUpdate();
                            
                            //getHibernateTemplate().delete(obj);
                            log.debug("After Deleting "+deletedEntities+" Tasks");
                        }
                        catch (DataAccessException e) {
                            log.warn("Setting Rollback Only",e);
                            ts.setRollbackOnly();
                            throw e;
                        }
                        return null;
                    }
                }
        ); 
		
	}

    private Session currentSession() {
        return entityManager.unwrap(Session.class);
    }
}
