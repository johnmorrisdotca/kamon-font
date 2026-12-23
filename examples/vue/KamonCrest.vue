<script setup>
import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

defineProps({ id: String, label: String });
</script>

<template>
  <span role="img" :aria-label="label">{{ codepoints[id].character }}</span>
</template>

<style scoped>
span {
  font-family: "Kamon Crests", sans-serif;
  font-size: 8rem;
}
</style>
