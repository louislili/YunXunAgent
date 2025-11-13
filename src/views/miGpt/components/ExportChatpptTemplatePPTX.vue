<template>
  <div class="btns">
    <!-- <Button class="btn export export-btn" type="primary" @click="toPdf()">去编辑</Button> -->
    <Button class="btn export export-btn" type="primary" @click="handleDowloadPPT">导出 PPTX</Button>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { download } from '@/utils/request'
import Button from '@/components/Button.vue'

const props = defineProps({
  recordItem: {
    type: Object,
    default: () => ({
      filePath: '',
      content: '',
      qaValue: ''
    }),
  }
})

// 下载ppt
async function handleDowloadPPT() {
  try {
    const item = props.recordItem
    console.log('props.recordItem', props.recordItem)

    let filename = item.content
    download('/report/download/downloadByPath',{
      path: item.filePath
    },filename)
  }
  catch (e) {
    console.log(e)
  }
}
</script>

<style lang="scss" scoped>
.export-pptx-dialog {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.configs {
  width: 350px;
  height: calc(100% - 100px);
  display: flex;
  flex-direction: column;
  justify-content: center;

  .row {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 25px;
  }

  .title {
    width: 100px;
    position: relative;

    &::after {
      content: attr(data-range);
      position: absolute;
      top: 20px;
      left: 0;
    }
  }
  .config-item {
    flex: 1;
  }

  .tip {
    font-size: 12px;
    color: #aaa;
    line-height: 1.8;
    margin-top: 10px;
  }
}
.btns {
  width: 230px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  float: right;
  .export {
    flex: 1;
  }
  button {
    width: 110px;
    border-radius: 32px;
    overflow: hidden;
    margin-left: 10px;
  }
  .close {
    width: 100px;
    margin-left: 10px;
  }
}
</style>
