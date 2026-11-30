<script setup lang="ts">
import { ref, toRaw } from "vue";
import { useRoute, useRouter } from "vue-router";

import {
  setGroup,
  useGroupAnnotationsDTO,
  useGroupGeneralDTO,
  useGroupMemberOfDTO,
  useGroupMembersDTO,
} from "@/stores/group";
import type { Group } from "@/types/group";
import { useAlertStore } from "@/utils/alertStore";
import { useProgressStore } from "@/utils/progress";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

import GroupTabView from "./group-tabs/GroupTabView.vue";

const router = useRouter();
const route = useRoute();
const rest: UseFetchApis = useFetch();
const alertStore = useAlertStore();
const progress = useProgressStore();
const groupId = route.params.id as string;

const groupGeneral = useGroupGeneralDTO();
const groupMembers = useGroupMembersDTO();
const groupMemberOf = useGroupMemberOfDTO();
const groupAnnotations = useGroupAnnotationsDTO();

const editing = ref(false);
const isGroupAvailable = ref(false);
const isPageAvailable = ref(true);

let originalGroup: Group | null = null;

const fetchGroupDetails = async () => {
  isGroupAvailable.value = false;
  progress.start();
  try {
    const data: Group = await rest.get("groups/" + groupId);
    if (data) {
      isGroupAvailable.value = true;
      setGroup(data);
    } else {
      isPageAvailable.value = false;
      router.push("/groups/");
    }
  } finally {
    progress.end();
  }
};

const save = async () => {
  progress.start();
  try {
    const dataReq = {
      general: groupGeneral.getData(),
      annotations: groupAnnotations.annotations.map((annotation) => ({
        date: annotation.date,
        note: annotation.note,
        user: annotation.user,
      })),
    };

    const response = await rest.put("groups/" + groupGeneral.id, dataReq);
    if (response == 200) {
      showSuccessMessage();
      editing.value = false;
      await fetchGroupDetails();
    }
  } catch (err: unknown) {
    const msg = err as Error;
    showErrorMessage(msg.message);
  } finally {
    progress.end();
  }
};

const setEditing = (isEditing: boolean) => {
  if (isEditing) {
    originalGroup = {
      general: JSON.parse(JSON.stringify(toRaw(groupGeneral.getData()))),
      members: JSON.parse(JSON.stringify(toRaw(groupMembers.members))),
      memberOf: JSON.parse(JSON.stringify(toRaw(groupMemberOf.memberOf))),
      annotations: JSON.parse(
        JSON.stringify(toRaw(groupAnnotations.annotations)),
      ),
    };
  } else if (originalGroup) {
    groupGeneral.setData(originalGroup.general);
    groupMembers.setData(originalGroup.members);
    groupMemberOf.setData(originalGroup.memberOf);
    groupAnnotations.setData(originalGroup.annotations);
  }
  editing.value = isEditing;
};

const showErrorMessage = (message: string) => {
  alertStore.error(message, message, "Group not saved");
};

const showSuccessMessage = () => {
  alertStore.info("Group successfully saved");
};

await fetchGroupDetails();
</script>

<template>
  <GroupTabView
    v-if="isPageAvailable"
    :editing="editing"
    :isGroupAvailable="isGroupAvailable"
    @setEditing="setEditing"
    @save="save"
  />
</template>
