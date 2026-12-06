<script setup lang="ts">
import { type SelectChangeEvent, Textarea } from "primevue";
import { computed, ref, watch } from "vue";

import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupProfileDTO } from "@/stores/group";
import { useProfiles } from "@/stores/profiles";
import { useUserProfileStore } from "@/stores/users";
import type { Profile } from "@/types/profile";
import { camelCaseToTitleCase } from "@/utils/helper";
import { useProgressStore } from "@/utils/progress";

const progress = useProgressStore();
const props = defineProps<{
  editing: boolean;
}>();

const groupProfile = useGroupProfileDTO().profile;

const timeUnits = ref(["SECOND", "MINUTE", "HOUR", "DAY", "WEEK"]);
const sizeUnits = ref(["B", "KB", "MB", "GB"]);
const harvesterTypes = ref(["HERITRIX1", "HERITRIX3"]);

const profileStore = useProfiles();
const userProfile = useUserProfileStore();
const selectedHarvesterType = ref(groupProfile.harvesterType);
const selectedProfile = ref({} as Profile | undefined);

type ProfileWithDefault = Profile & { default?: boolean };

const selectInitialProfile = () => {
  const profiles = profileStore.profiles as ProfileWithDefault[];
  if (profiles.length === 0) {
    return;
  }

  if (groupProfile.id != null) {
    const selected = profiles.find((profile) => profile.id === groupProfile.id);
    if (selected) {
      selectedProfile.value = selected;
    }
    return;
  }

  const defaultProfile = profiles.find(
    (profile) =>
      profile.default === true &&
      profile.agency === userProfile.agency &&
      profile.type === selectedHarvesterType.value,
  );

  const fallbackProfile = profiles.find(
    (profile) => profile.type === selectedHarvesterType.value,
  );

  const profileToUse = defaultProfile || fallbackProfile;
  if (!profileToUse) {
    return;
  }

  selectedProfile.value = profileToUse;
  useGroupProfileDTO().setProfile(profileToUse);
};

const onChangeProfile = (event: SelectChangeEvent) => {
  useGroupProfileDTO().setProfile(event.value);
};

const baseProfileOptions = computed(() => {
  return profileStore.profiles.filter(
    (profile) => profile.type == selectedHarvesterType.value,
  );
});

watch(
  () => props.editing,
  async (newEditing) => {
    if (newEditing) {
      await profileStore.fetchProfiles();
      selectInitialProfile();
      groupProfile.overrides.forEach((override) => {
        if (Array.isArray(override.value)) {
          override.value = override.value.join("\n");
        }
      });
    }
  },
);
</script>

<template>
  <div v-if="!progress.visible">
    <div class="flex items-center justify-between mt-6">
      <h4
        style="
          display: inline-block;
          height: auto;
          margin: 0;
          padding: 0 0 4px 0;
        "
      >
        Base Profile
      </h4>
    </div>
    <WctTabViewPanel class="mt-2">
      <div class="grid grid-cols-5 p-1">
        <p>Harvester Type</p>
        <Select
          v-if="editing"
          v-model="selectedHarvesterType"
          :options="harvesterTypes"
          :disabled="!editing"
        />
        <p v-else class="font-semibold">{{ groupProfile.harvesterType }}</p>
      </div>
      <div class="grid grid-cols-5 p-1">
        <p>Base Profile</p>
        <Select
          v-if="editing"
          v-model="selectedProfile"
          :options="baseProfileOptions"
          optionLabel="name"
          :disabled="!editing"
          @change="onChangeProfile"
        />
        <p v-else class="font-semibold">{{ groupProfile.name }}</p>
      </div>
    </WctTabViewPanel>

    <div class="flex items-center justify-between mt-6">
      <h4
        style="
          display: inline-block;
          height: auto;
          margin: 0;
          padding: 0 0 4px 0;
        "
      >
        Profile Overrides
      </h4>
    </div>
    <WctTabViewPanel class="mt-2">
      <DataTable
        class="w-full"
        :rowHover="true"
        :value="groupProfile.overrides"
      >
        <Column field="id" header="Profile Element">
          <template #body="{ data }">
            {{ camelCaseToTitleCase(data.id) }}
          </template>
        </Column>
        <Column field="value" header="Override Value">
          <template #body="{ data }">
            <div v-if="typeof data.value == 'boolean'">
              <Checkbox
                v-if="editing"
                v-model="data.value"
                :binary="true"
                :disabled="!editing"
              />
              <p v-else class="font-semibold">
                {{ data.value ? "Yes" : "No" }}
              </p>
            </div>
            <div
              v-else-if="data.id == 'blockedUrls' || data.id == 'includedUrls'"
            >
              <Textarea
                v-if="editing"
                :key="data.id"
                v-model="data.value"
                :disabled="!editing"
                class="w-2/3"
              />
              <p
                v-else
                v-for="(item, index) in data.value"
                :key="index"
                class="font-semibold w-2/3 !mb-1"
              >
                {{ item }}
              </p>
            </div>
            <div v-else>
              <div v-if="editing" class="flex justify-start">
                <InputNumber
                  class="w-6"
                  v-model="data.value"
                  inputId="minmax-buttons"
                  mode="decimal"
                  :minFractionDigits="
                    data.id == 'dataLimit' || data.id == 'timeLimit' ? 1 : 0
                  "
                  showButtons
                  :min="0"
                  :disabled="!editing"
                  style="width: 16rem"
                />
                <Select
                  v-if="data.id == 'dataLimit'"
                  class="ml-2"
                  v-model="data.unit"
                  :options="sizeUnits"
                  :disabled="!editing"
                />
                <Select
                  v-else-if="data.id == 'timeLimit'"
                  class="ml-2"
                  v-model="data.unit"
                  :options="timeUnits"
                  :disabled="!editing"
                />
              </div>
              <div v-else>
                <p class="font-semibold">
                  {{
                    `${data.value ? data.value : ""} ${data.unit ? data.unit : ""}`
                  }}
                </p>
              </div>
            </div>
          </template>
        </Column>
        <Column
          field="enabled"
          header="Enable Override"
          :headerStyle="editing ? 'display: flex; justify-content: center' : ''"
        >
          <template #body="{ data }">
            <div v-if="editing" class="flex justify-center">
              <Checkbox
                v-if="editing"
                id="checkOption1"
                name="option1"
                value="Run on Approval"
                v-model="data.enabled"
                :binary="true"
                :disabled="!editing"
              />
            </div>
            <p v-else class="font-semibold">{{ data.value ? "Yes" : "No" }}</p>
          </template>
        </Column>
      </DataTable>
    </WctTabViewPanel>
  </div>
</template>
