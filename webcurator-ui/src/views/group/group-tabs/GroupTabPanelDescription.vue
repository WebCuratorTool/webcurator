<script setup lang="ts">
import { ref } from "vue";

import WctFormField from "@/components/WctFormField.vue";
import WctTabViewPanel from "@/components/WctTabViewPanel.vue";
import { useGroupDescriptionDTO } from "@/stores/group";

defineProps<{
  editing: boolean;
}>();

const groupDescription = ref(useGroupDescriptionDTO().description);

const types = ref([
  "",
  "Collection",
  "Dataset",
  "Event",
  "Image",
  "Interactive Resource",
  "Moving Image",
  "Physical Object",
  "Service",
  "Software",
  "Sound",
  "Still Image",
  "Text",
  "Serial",
  "eSerial",
]);
</script>

<template>
  <div class="flex items-center justify-between mt-6">
    <h4
      style="display: inline-block; height: auto; margin: 0; padding: 0 0 4px 0"
    >
      Description
    </h4>
  </div>
  <WctTabViewPanel class="mt-2" columns>
    <div class="flex items-start justify-between gap-8 w-full">
      <div class="flex flex-col items-start gap-2 w-full">
        <WctFormField label="Identifier">
          <InputText
            v-if="editing"
            v-model="groupDescription.identifier"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.identifier }}</p>
        </WctFormField>
        <WctFormField label="Description">
          <Textarea
            v-if="editing"
            v-model="groupDescription.description"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.description }}</p>
        </WctFormField>
        <WctFormField label="Subject">
          <Textarea
            v-if="editing"
            v-model="groupDescription.subject"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.subject }}</p>
        </WctFormField>
        <WctFormField label="Creator">
          <InputText
            v-if="editing"
            v-model="groupDescription.creator"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.creator }}</p>
        </WctFormField>
        <WctFormField label="Contributor">
          <InputText
            v-if="editing"
            v-model="groupDescription.contributor"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.contributor }}</p>
        </WctFormField>
      </div>

      <div class="flex flex-col items-start gap-2 w-full">
        <WctFormField label="Type">
          <Select
            v-if="editing"
            v-model="groupDescription.type"
            :options="types"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.type }}</p>
        </WctFormField>
        <WctFormField label="Format">
          <InputText
            v-if="editing"
            v-model="groupDescription.format"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.format }}</p>
        </WctFormField>
        <WctFormField label="Source">
          <InputText
            v-if="editing"
            v-model="groupDescription.source"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.source }}</p>
        </WctFormField>
        <WctFormField label="Language">
          <InputText
            v-if="editing"
            v-model="groupDescription.language"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.language }}</p>
        </WctFormField>
        <WctFormField label="Relation">
          <InputText
            v-if="editing"
            v-model="groupDescription.relation"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.relation }}</p>
        </WctFormField>
        <WctFormField label="Coverage">
          <InputText
            v-if="editing"
            v-model="groupDescription.coverage"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.coverage }}</p>
        </WctFormField>
        <WctFormField label="ISSN">
          <InputText
            v-if="editing"
            v-model="groupDescription.issn"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.issn }}</p>
        </WctFormField>
        <WctFormField label="ISBN">
          <InputText
            v-if="editing"
            v-model="groupDescription.isbn"
            :disabled="!editing"
          />
          <p v-else class="font-semibold">{{ groupDescription.isbn }}</p>
        </WctFormField>
      </div>
    </div>
  </WctTabViewPanel>
</template>
