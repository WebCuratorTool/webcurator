import { defineStore } from "pinia";
import { reactive, ref } from "vue";

import { useUserProfileStore } from "@/stores/users";
import type { SelectItem } from "@/types/commons";
import type {
  Group,
  GroupAccess,
  GroupDescription,
  GroupGeneral,
  GroupMember,
  GroupProfile,
  GroupSchedule,
  GroupSearchResponse,
  GroupSearchResultItem,
} from "@/types/group";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

const GROUP_STATE_PENDING = { name: "Pending", code: 8 } as SelectItem;
const GROUP_STATE_ACTIVE = { name: "Active", code: 9 } as SelectItem;
const GROUP_STATE_INACTIVE = { name: "Inactive", code: 10 } as SelectItem;

export const groupStateList = [
  GROUP_STATE_PENDING,
  GROUP_STATE_ACTIVE,
  GROUP_STATE_INACTIVE,
];

export const groupListPageState = reactive({
  totalRecords: 1,
  rows: 10,
  first: 0,
});

export const formatGroupState = (state: number) => {
  const found = groupStateList.find((item) => item.code === state);
  return found?.name || "Unknown";
};

export const useGroupListSearchStore = defineStore(
  "GroupListSearchStore",
  () => {
    const groupId = ref<number | null>(null);
    const name = ref("");
    const agency = ref<{ name: string; code: number | string }>();
    const owner = ref<{ name: string; code: string }>();
    const memberOf = ref("");
    const type = ref<string | null>(null);
    const nonDisplayOnly = ref(false);
    const states = ref<Array<{ name: string; code: number }>>([]);

    return {
      groupId,
      name,
      agency,
      owner,
      memberOf,
      type,
      nonDisplayOnly,
      states,
    };
  },
);

export const useGroupListDataStore = defineStore("GroupListDataStore", () => {
  const userProfile = useUserProfileStore();
  const rest: UseFetchApis = useFetch();

  interface GroupSearchConditions {
    groupId: number | null;
    name: string;
    agency: string | null;
    userId: string | null;
    memberOf: string;
    type: string | null;
    nonDisplayOnly: boolean;
    states: number[];
  }

  const loadingGroupList = ref(false);
  const groupList = ref<GroupSearchResultItem[]>([]);
  const groupTypes = ref<string[]>([]);
  const searchRequestId = ref(0);

  const searchTerms = useGroupListSearchStore();
  const searchConditions = ref<GroupSearchConditions | null>({
    groupId: null,
    name: "",
    agency: null,
    userId: null,
    memberOf: "",
    type: null,
    nonDisplayOnly: false,
    states: [] as number[],
  });

  const fetchGroupTypes = () => {
    rest.get<string[]>("groups/types").then((types) => {
      groupTypes.value = types;
    });
  };

  const getSearchConditions = (): GroupSearchConditions => {
    const conditions: GroupSearchConditions = {
      groupId: searchTerms.groupId,
      name: searchTerms.name,
      agency: searchTerms.agency?.name ?? null,
      userId: searchTerms.owner?.code ?? null,
      memberOf: searchTerms.memberOf,
      type: searchTerms.type,
      nonDisplayOnly: searchTerms.nonDisplayOnly,
      states: [] as number[],
    };

    if (searchTerms.states?.length > 0) {
      for (const state of searchTerms.states) {
        conditions.states.push(state.code);
      }
    }

    return conditions;
  };

  const executeSearch = (searchParams: {
    filter: ReturnType<typeof getSearchConditions>;
    offset: number;
    limit: number;
  }) => {
    const requestId = ++searchRequestId.value;
    loadingGroupList.value = true;

    return rest
      .post<GroupSearchResponse>("groups", searchParams, {
        header: "X-HTTP-Method-Override",
        value: "GET",
      })
      .then((data) => {
        if (requestId !== searchRequestId.value) {
          return undefined;
        }
        return data;
      })
      .finally(() => {
        if (requestId === searchRequestId.value) {
          loadingGroupList.value = false;
        }
      });
  };

  const updatePage = (first: number, rows: number) => {
    const currentFilter = searchConditions.value || getSearchConditions();
    const searchParams = {
      filter: currentFilter,
      offset: first,
      limit: rows,
    };

    executeSearch(searchParams).then((data) => {
      if (!data) {
        return;
      }

      groupList.value = data.groups;
      groupListPageState.totalRecords = data.amount;
      groupListPageState.first = data.offset;
      groupListPageState.rows = data.limit;
    });
  };

  const search = () => {
    searchConditions.value = getSearchConditions();
    groupListPageState.first = 0;
    updatePage(0, groupListPageState.rows);
  };

  const resetFilter = () => {
    searchTerms.owner = {
      name: userProfile.currUserName,
      code: userProfile.name,
    };
    searchTerms.agency = {
      name: userProfile.agency,
      code: userProfile.agency,
    };
    searchTerms.groupId = null;
    searchTerms.name = "";
    searchTerms.memberOf = "";
    searchTerms.type = null;
    searchTerms.nonDisplayOnly = false;
    searchTerms.states = [];
    search();
  };

  fetchGroupTypes();
  search();

  return {
    groupList,
    loadingGroupList,
    groupTypes,
    searchTerms,
    search,
    resetFilter,
    updatePage,
    pageState: groupListPageState,
  };
});

export const initNewGroup = () => {
  useGroupGeneralDTO().initData();
  useGroupMembersDTO().initData();
  useGroupMemberOfDTO().initData();
  useGroupDescriptionDTO().initData();
  useGroupProfileDTO().initData();
  useGroupSchedulesDTO().initData();
  useGroupAccessDTO().initData();
  useGroupAnnotationsDTO().initData();
};

export const setGroup = (group: Group) => {
  useGroupGeneralDTO().setData(group.general);
  useGroupMembersDTO().setData(group.members || []);
  useGroupMemberOfDTO().setData(group.memberOf || []);
  useGroupDescriptionDTO().setData(
    group.description || ({} as GroupDescription),
  );
  if (group.profile) {
    useGroupProfileDTO().setData(group.profile);
  }
  useGroupSchedulesDTO().setData(group.schedules || []);
  useGroupAccessDTO().setData(group.access || ({} as GroupAccess));
  useGroupAnnotationsDTO().setData(group.annotations || []);
};

export const useGroupGeneralDTO = defineStore("GroupDTOGeneral", () => {
  const id = ref<number | undefined>();
  const name = ref("");
  const description = ref("");
  const referenceNumber = ref("");
  const type = ref("");
  const owner = ref("");
  const ownerInfo = ref("");
  const dateFrom = ref<Date | null>(null);
  const dateTo = ref<Date | null>(null);
  const sipType = ref(1);

  const userProfile = useUserProfileStore();

  const initData = () => {
    id.value = undefined;
    name.value = "";
    description.value = "";
    referenceNumber.value = "";
    type.value = "";
    owner.value = userProfile.name;
    ownerInfo.value = "";
    dateFrom.value = null;
    dateTo.value = null;
    sipType.value = 1;
  };

  const setData = (data: GroupGeneral) => {
    id.value = data.id;
    name.value = data.name;
    description.value = data.description;
    referenceNumber.value = data.referenceNumber;
    type.value = data.type;
    owner.value = data.owner;
    ownerInfo.value = data.ownerInfo;
    dateFrom.value = data.dateFrom ? new Date(data.dateFrom) : null;
    dateTo.value = data.dateTo ? new Date(data.dateTo) : null;
    sipType.value = data.sipType;
  };

  const getData = () => {
    return {
      id: id.value,
      name: name.value,
      description: description.value,
      referenceNumber: referenceNumber.value,
      type: type.value,
      owner: owner.value,
      ownerInfo: ownerInfo.value,
      dateFrom: dateFrom.value,
      dateTo: dateTo.value,
      sipType: sipType.value,
    } as GroupGeneral;
  };

  return {
    id,
    name,
    description,
    referenceNumber,
    type,
    owner,
    ownerInfo,
    dateFrom,
    dateTo,
    sipType,
    initData,
    setData,
    getData,
  };
});

export const useGroupMembersDTO = defineStore("GroupDTOMembers", () => {
  const members = ref<GroupMember[]>([]);

  const initData = () => {
    members.value = [];
  };

  const setData = (data: GroupMember[]) => {
    members.value = [...data];
  };

  const addMember = (member: GroupMember) => {
    if (!members.value.some((m) => m.id === member.id)) {
      members.value.push(member);
    }
  };

  const removeMember = (memberId: number) => {
    members.value = members.value.filter((m) => m.id !== memberId);
  };

  return { members, initData, setData, addMember, removeMember };
});

export const useGroupMemberOfDTO = defineStore("GroupDTOMemberOf", () => {
  const memberOf = ref<GroupMember[]>([]);

  const initData = () => {
    memberOf.value = [];
  };

  const setData = (data: GroupMember[]) => {
    memberOf.value = [...data];
  };

  return { memberOf, initData, setData };
});

export const useGroupAnnotationsDTO = defineStore("GroupDTOAnnotations", () => {
  const annotations = ref<
    { date: number | string; note: string; user: string; alert: boolean }[]
  >([]);

  const initData = () => {
    annotations.value = [];
  };

  const setData = (
    data: {
      date: number | string;
      note: string;
      user: string;
      alert: boolean;
    }[],
  ) => {
    annotations.value = [...data];
  };

  return { annotations, initData, setData };
});

const profileOverrides = [
  { id: "documentLimit", value: 0, enabled: false },
  { id: "dataLimit", value: 0.0, enabled: false, unit: "B" },
  { id: "timeLimit", value: 0.0, enabled: false, unit: "SECOND" },
  { id: "maxPathDepth", value: 0, enabled: false },
  { id: "maxHops", value: 0, enabled: false },
  { id: "maxTransitiveHops", value: 0, enabled: false },
  { id: "ignoreRobots", value: false, enabled: false },
  { id: "extractJs", value: false, enabled: false },
  { id: "ignoreCookies", value: false, enabled: false },
  { id: "blockedUrls", value: [], enabled: false },
  { id: "includedUrls", value: [], enabled: false },
];

export const useGroupDescriptionDTO = defineStore("GroupDescriptionDTO", () => {
  const description = ref({} as GroupDescription);

  const initData = () => {
    description.value = {} as GroupDescription;
  };

  const setData = (data: GroupDescription) => {
    Object.assign(description.value, data);
  };

  const getData = () => description.value;

  return { description, initData, setData, getData };
});

export const useGroupProfileDTO = defineStore("GroupProfileDTO", () => {
  const profile = ref({} as GroupProfile);

  const initData = () => {
    profile.value = {} as GroupProfile;
    profile.value.id = null;
    profile.value.overrides = JSON.parse(JSON.stringify(profileOverrides));
  };

  const setData = (data: GroupProfile) => {
    Object.assign(profile.value, data);
  };

  const setProfile = (data: { id: number; type: string; name: string }) => {
    profile.value.id = data.id;
    profile.value.harvesterType = data.type;
    profile.value.name = data.name;
  };

  const getData = () => profile.value;

  return { profile, initData, setData, setProfile, getData };
});

export const useGroupSchedulesDTO = defineStore("GroupSchedulesDTO", () => {
  const schedules = ref<GroupSchedule[]>([]);

  const initData = () => {
    schedules.value = [];
  };

  const setData = (data: GroupSchedule[]) => {
    schedules.value = [...data];
  };

  const addSchedule = (schedule: GroupSchedule) => {
    schedules.value.push(schedule);
  };

  const replaceSchedule = (replacementSchedule: GroupSchedule) => {
    schedules.value = schedules.value.map((schedule) =>
      schedule.id === replacementSchedule.id ? replacementSchedule : schedule,
    );
  };

  const removeSchedule = (scheduleId: number | undefined) => {
    if (!scheduleId) {
      return;
    }
    schedules.value = schedules.value.filter((s) => s.id !== scheduleId);
  };

  const getData = () => schedules.value;

  return {
    schedules,
    initData,
    setData,
    addSchedule,
    replaceSchedule,
    removeSchedule,
    getData,
  };
});

export const useGroupAccessDTO = defineStore("GroupAccessDTO", () => {
  const access = ref({} as GroupAccess);

  const initData = () => {
    access.value = {
      displayTarget: true,
      accessZone: 0,
      accessZoneText: "Public",
      displayChangeReason: "",
      displayNote: "",
    };
  };

  const setData = (data: GroupAccess) => {
    Object.assign(access.value, data);
  };

  const getData = () => {
    const zoneMap: Record<string, number> = {
      Public: 0,
      Onsite: 1,
      Restricted: 2,
    };
    if (access.value.accessZoneText in zoneMap) {
      access.value.accessZone = zoneMap[access.value.accessZoneText];
    }
    return access.value;
  };

  return { access, initData, setData, getData };
});
