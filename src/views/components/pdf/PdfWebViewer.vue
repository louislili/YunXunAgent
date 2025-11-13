<template>
  <div class="pdf-preview">
    <iframe id="iframe" :src="iframeUrl" frameborder="0" width="100%" height="100%"></iframe>
  </div>
</template>

<script setup>
import { watch, ref } from 'vue'

const props = defineProps({
  pdfSource: {
    type: String,
    default: '',
  },
  mode: {
    type: String,
    default: '',
  },
})

const viewer_path = '/pdfjs3/web/viewer.html?file='
const viewer_path_detail = '/pdfjs3/web/viewer-detail.html?file='
const iframeUrl = ref('')

// pdfSource 变化
watch(
  () => props.pdfSource,
  (newValue, oldValue) => {
    // console.log(`pdfSource changed from ${oldValue} to ${newValue}`)
    if (newValue && newValue.length > 0) {
      if ('detail' === props.mode) {
        iframeUrl.value = viewer_path_detail + encodeURIComponent(newValue)
      }
      else {
        iframeUrl.value = viewer_path + encodeURIComponent(newValue)
      }
    }
  }
)
</script>

<style lang="scss" scoped>
.pdf-preview {
  position: relative;
  height: 100vh;
  box-sizing: border-box;
  background-color: e9e9e9;
}
</style>
