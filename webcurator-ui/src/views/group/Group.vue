<script setup lang="ts">
import { ref, toRaw } from "vue";
import { useRoute, useRouter } from "vue-router";

import {
  setGroup,
  useGroupAccessDTO,
  useGroupAnnotationsDTO,
  useGroupDescriptionDTO,
  useGroupGeneralDTO,
  useGroupMemberOfDTO,
  useGroupMembersDTO,
  useGroupProfileDTO,
  useGroupSchedulesDTO,
} from "@/stores/group";
import type { Group, GroupAccess, GroupDescription } from "@/types/group";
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
const groupDescription = useGroupDescriptionDTO();
const groupProfile = useGroupProfileDTO();
const groupSchedules = useGroupSchedulesDTO();
const groupAccess = useGroupAccessDTO();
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
      description: groupDescription.getData(),
      profile: groupProfile.getData(),
      schedules: groupSchedules.getData(),
      access: groupAccess.getData(),
      annotations: groupAnnotations.annotations.map((annotation) => ({
        date: annotation.date,
        note: annotation.note,
        user: annotation.user,
      })),
    };

    dataReq.profile.overrides.forEach((override) => {
      if (override.id == "blockedUrls" || override.id == "includedUrls") {
        if (!Array.isArray(override.value)) {
          override.value = override.value
            ? override.value
                .toString()
                .split("\n")
                .filter((line) => line.trim() !== "")
            : [];
        }
      }
    });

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
      description: JSON.parse(
        JSON.stringify(toRaw(groupDescription.getData())),
      ),
      profile: JSON.parse(JSON.stringify(toRaw(groupProfile.getData()))),
      schedules: JSON.parse(JSON.stringify(toRaw(groupSchedules.getData()))),
      access: JSON.parse(JSON.stringify(toRaw(groupAccess.getData()))),
      annotations: JSON.parse(
        JSON.stringify(toRaw(groupAnnotations.annotations)),
      ),
    };
  } else if (originalGroup) {
    groupGeneral.setData(originalGroup.general);
    groupMembers.setData(originalGroup.members);
    groupMemberOf.setData(originalGroup.memberOf);
    groupDescription.setData(
      originalGroup.description || ({} as GroupDescription),
    );
    if (originalGroup.profile) {
      groupProfile.setData(originalGroup.profile);
    }
    groupSchedules.setData(originalGroup.schedules || []);
    groupAccess.setData(originalGroup.access || ({} as GroupAccess));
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
