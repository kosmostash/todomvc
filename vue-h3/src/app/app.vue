<script setup lang="ts">
import { AppProvider } from "_/app";

import "@/styles/todomvc.css";
</script>

<template>
  <AppProvider>
    <RouterView />
  </AppProvider>
</template>
