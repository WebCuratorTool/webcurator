<script setup lang="ts">
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import z from "zod";

import { initNewGroup, useGroupAnnotationsDTO, useGroupGeneralDTO } from "@/stores/group";
import { useAlertStore } from "@/utils/alertStore";
import { useProgressStore } from "@/utils/progress";
import { useFetch, type UseFetchApis } from "@/utils/rest.api";

import GroupTabView from "./group-tabs/GroupTabView.vue";

const router = useRouter();
const progress = useProgressStore();
const alertStore = useAlertStore();

const editing = ref(true);
const isGroupAvailable = ref(false);
const validationErrors = ref<string | undefined>();

const rest: UseFetchApis = useFetch();

const groupGeneral = useGroupGeneralDTO();
const groupAnnotations = useGroupAnnotationsDTO();

const groupName = z.string().min(1, "Name is required");

const save = async () => {
  const validationResult = groupName.safeParse(groupGeneral.name);
  if (!validationResult.success) {
    validationErrors.value = z.flattenError(validationResult.error).formErrors[0];
    return;
  }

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

    const response = await rest.post("groups", dataReq);
    if (response == 201 || response == 200) {
      showSuccessMessage();
      editing.value = false;
    }
  } catch (err: unknown) {
    const msg = err as Error;
    showErrorMessage(msg.message);
  } finally {
    progress.end();
    router.push("/groups/");
  }
};

const setEditing = (isEditing: boolean) => {
  editing.value = isEditing;
  if (!isEditing) {
    router.push("/groups/");
  }
};

const showErrorMessage = (message: string) => {
  alertStore.error(message, message, "Group not saved");
};

const showSuccessMessage = () => {
  alertStore.info("Group successfully saved");
};

watch(
  () => groupGeneral.name,
  (newName) => {
    const validationResult = groupName.safeParse(newName);
    if (!validationResult.success) {
      validationErrors.value = z.flattenError(validationResult.error).formErrors[0];
    } else {
      validationErrors.value = undefined;
    }
  },
);

initNewGroup();
</script>

<template>
  <GroupTabView
    :editing="editing"
    :isGroupAvailable="isGroupAvailable"
    :validationErrors="validationErrors"
    @setEditing="setEditing"
    @save="save"
  />
</template>
