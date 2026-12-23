<script setup lang="ts">
import { useLoaderData, useParams } from "_/use";
import SiteFooter from "@/components/SiteFooter.vue";
import TodoApp from "@/components/TodoApp.vue";

const data = useLoaderData<"{filter}">();
const params = useParams<"{filter}">();
</script>

<template>
  <TodoApp v-if="data" :data="data" :filter="params.filter" />
  <SiteFooter />
</template>
