<script setup lang="ts">
import { useConfirm } from "primevue/useconfirm";
import { onMounted } from "vue";
import { useRouter } from "vue-router";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useAgenciesStore } from "@/stores/agencies";
import {
  formatGroupState,
  groupStateList,
  useGroupListDataStore,
} from "@/stores/group";
import { useUsersStore } from "@/stores/users";
import { useAlertStore } from "@/utils/alertStore";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

const router = useRouter();
const confirm = useConfirm();
const alertStore = useAlertStore();

const rest: UseFetchApis = useFetch();
const users = useUsersStore();
const agencies = useAgenciesStore();
const groupListData = useGroupListDataStore();

const createNew = () => {
  router.push("/groups/new/");
};

const deleteGroup = (id: number) => {
  confirm.require({
    message: `Are you sure you want to delete group ${id}?`,
    header: "Confirm Delete",
    icon: "pi pi-info-circle",
    rejectLabel: "Cancel",
    acceptLabel: "Delete",
    rejectClass: "p-button-secondary p-button-outlined",
    acceptClass: "p-button-danger",
    accept: () => {
      rest
        .delete("groups/" + id, {})
        .then(() => {
          const message = `Group ${id} deleted`;
          alertStore.info(message, message, "Confirmed");
          groupListData.search();
        })
        .catch((err: unknown) => {
          const msg = err as Error;
          alertStore.error(msg.message);
        });
    },
  });
};

onMounted(() => {
  groupListData.search();
});
</script>

<template>
  <Toast />
  <ConfirmDialog></ConfirmDialog>

  <p class="title pt-8">Groups</p>

  <div class="flex flex-col justify-start w-full">
    <h5>Query</h5>
    <div class="flex items-end justify-between w-full mb-4">
      <div
        class="flex items-center justify-start sm:w-5/6 gap-4"
        id="grid-search"
      >
        <WctTopLabel label="Group ID" class="w-26">
          <InputNumber
            v-model="groupListData.searchTerms.groupId"
            :useGrouping="false"
            pt:pcInputText:root:class="max-w-full"
          />
        </WctTopLabel>
        <WctTopLabel label="Name" class="flex-grow">
          <InputText v-model="groupListData.searchTerms.name" type="text" />
        </WctTopLabel>
        <WctTopLabel label="Member of" class="flex-grow">
          <InputText v-model="groupListData.searchTerms.memberOf" type="text" />
        </WctTopLabel>
      </div>
      <Button
        class="wct-primary-button max-w-25"
        label="Search"
        icon="pi pi-search"
        id="search-button"
        @click="groupListData.search()"
      />
    </div>

    <div class="flex items-center justify-between w-full mb-8">
      <div
        class="flex items-center justify-start sm:w-5/6 gap-4"
        id="grid-search"
      >
        <InputGroup>
          <InputGroupAddon pt:root:class="!text-gray-700"
            >Agency</InputGroupAddon
          >
          <Select
            id="agency"
            v-model="groupListData.searchTerms.agency"
            :options="agencies.agencyListWithEmptyItem"
            optionLabel="name"
            placeholder="Select an Agency"
            showClear
          />
        </InputGroup>

        <InputGroup>
          <InputGroupAddon pt:root:class="!text-gray-700"
            >Owner</InputGroupAddon
          >
          <Select
            id="owner"
            v-model="groupListData.searchTerms.owner"
            :options="users.userListWithEmptyItem"
            optionLabel="name"
            placeholder="Select an Owner"
            showClear
          />
        </InputGroup>

        <InputGroup>
          <InputGroupAddon pt:root:class="!text-gray-700">Type</InputGroupAddon>
          <Select
            id="type"
            v-model="groupListData.searchTerms.type"
            :options="groupListData.groupTypes"
            placeholder="Select a Type"
            showClear
          />
        </InputGroup>

        <InputGroup>
          <InputGroupAddon pt:root:class="!text-gray-700"
            >State</InputGroupAddon
          >
          <MultiSelect
            v-model="groupListData.searchTerms.states"
            :options="groupStateList"
            optionLabel="name"
            placeholder="Select States"
            :maxSelectedLabels="3"
            showClear
          />
        </InputGroup>

        <div
          class="flex items-center justify-between flex-grow border rounded-md w-2/3"
          style="padding: 0.5rem; border-color: var(--p-inputtext-border-color)"
        >
          <label for="non-display-only">Non-Display Only</label>
          <Checkbox
            v-model="groupListData.searchTerms.nonDisplayOnly"
            :binary="true"
            inputId="non-display-only"
          />
        </div>
      </div>
      <Button
        @click="groupListData.resetFilter()"
        class="max-w-25"
        label="Clear"
        icon="pi pi-times"
        outlined
        fluid
      />
    </div>

    <Divider type="solid" />

    <div class="mb-8">
      <div class="flex justify-between">
        <h4>Results</h4>
        <Button icon="pi pi-plus" label="Create New" text @click="createNew" />
      </div>
      <WctTabViewPanel>
        <Loading v-if="groupListData.loadingGroupList" />
        <div v-else>
          <DataTable
            v-if="groupListData.groupList && groupListData.groupList.length"
            class="w-full"
            :value="groupListData.groupList"
            size="small"
            dataKey="id"
            :rowHover="true"
            filterDisplay="menu"
            columnResizeMode="fit"
            resizableColumns
          >
            <Column
              field="id"
              sortable
              header="Id"
              dataType="numeric"
              class="w-26"
            />
            <Column field="name" header="Name" sortable>
              <template #body="{ data }">
                <router-link :to="`/groups/${data.id}`">{{
                  data.name
                }}</router-link>
              </template>
            </Column>
            <Column field="type" header="Type" sortable class="w-30" />
            <Column field="agency" header="Agency" sortable class="w-30" />
            <Column field="owner" header="Owner" sortable class="w-30" />
            <Column field="state" header="State" sortable class="w-30">
              <template #body="{ data }">
                {{ formatGroupState(data.state) }}
              </template>
            </Column>
            <Column header="Action" field="id" class="w-40">
              <template #body="{ data }">
                <Button
                  icon="pi pi-eye"
                  text
                  @click="router.push(`/groups/${data.id}`)"
                />
                <Button
                  icon="pi pi-pencil"
                  text
                  @click="router.push(`/groups/${data.id}`)"
                />
                <Button icon="pi pi-trash" text @click="deleteGroup(data.id)" />
              </template>
            </Column>
            <template #footer>
              <div class="flex justify-end w-full">
                <Paginator
                  :pageLinkSize="3"
                  :first="groupListData.pageState.first"
                  :rows="groupListData.pageState.rows"
                  :totalRecords="groupListData.pageState.totalRecords"
                  :rowsPerPageOptions="[10, 20, 50, 100]"
                  @page="groupListData.updatePage($event.first, $event.rows)"
                  template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
                  currentPageReportTemplate="Results {first} to {last} of {totalRecords}"
                >
                </Paginator>
              </div>
            </template>
          </DataTable>
          <div v-else class="text-center">
            <p class="text-500">No groups found</p>
          </div>
        </div>
      </WctTabViewPanel>
    </div>
  </div>
</template>
