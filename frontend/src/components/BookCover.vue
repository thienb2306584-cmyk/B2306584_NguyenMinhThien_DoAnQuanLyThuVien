<template>
  <div
    class="overflow-hidden border border-[#DEC9AE] bg-[#EFE0CA] flex items-center justify-center shrink-0"
    :class="boxClass"
  >
    <img
      v-if="src"
      :src="src"
      :alt="title"
      class="w-full h-full object-cover"
    />
    <div v-else class="p-2 text-center select-none">
      <div class="text-xs font-semibold uppercase tracking-wider text-[#785531]">
        {{ initials }}
      </div>
      <div class="mt-1 text-[10px] leading-tight text-[#715842] line-clamp-2">
        {{ title }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  src: { type: String, default: '' },
  title: { type: String, default: 'Sách' },
  boxClass: { type: String, default: 'w-16 h-24 rounded' }
});

const initials = computed(() => {
  const words = (props.title || 'S').trim().split(/\s+/);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');
});
</script>
