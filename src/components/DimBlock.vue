<template>
  <div v-if="d" class="dim-lines">
    <p><strong>得分：</strong>{{ d.score ?? '—' }} · {{ d.level || '' }}</p>
    <p v-if="d.strengths?.length"><strong>优势：</strong>{{ d.strengths.join('；') }}</p>
    <p v-if="d.gaps?.length"><strong>差距：</strong>{{ d.gaps.join('；') }}</p>
    <p v-if="d.recommendations?.length"><strong>建议：</strong>{{ d.recommendations.join('；') }}</p>
  </div>
</template>

<script setup>
defineProps({
  d: { type: Object, default: null },
})
</script>
