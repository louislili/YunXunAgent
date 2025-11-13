<template>
  <div class="layout-file">
    <VueOfficeDocx
      :src="url"
      @rendered="rendered"
      v-if="type == 'docx' || type == 'doc'"
    />
    <VueOfficeExcel
      :src="url"
      @rendered="rendered"
      v-else-if="type == 'xlsx' || type == 'xls'"
    />
    <VueOfficePdf
      :style="{ height: '100%' }"
      :src="url"
      @rendered="rendered"
      v-else-if="type == 'pdf'"
    />
  </div>
  <!-- 你还需要添加 PPT 组件的展示逻辑 -->
</template>

<script setup>
import { ref } from 'vue'
// 引入相关样式
import '@vue-office/docx/lib/index.css'
import '@vue-office/excel/lib/index.css'

import VueOfficeDocx from '@vue-office/docx'
import VueOfficeExcel from '@vue-office/excel'
import VueOfficePdf from '@vue-office/pdf'
// 如果需要展示 PPT，导入相应的组件

const props = defineProps({
  type: String,
  url: String,
})

const rendered = (e) => {
  
}
</script>

<style lang="scss" scoped>
.layout-file {
  width: 100%;
  float: left;
  margin-top: 0.8rem;
  margin-right: 0.8rem;
  position: relative;
  border-radius: 0.3rem;
  &:nth-child(1),
  &:nth-child(2) {
    margin-top: 0;
  }
  .layout-file-title {
    position: absolute;
    top: 0.5rem;
    right: 1.5rem;
    background-color: rgba(255, 0, 0, 0.8);
    padding: 0.1rem 0.4rem;
    z-index: 99;
    color: #fff;
    border-radius: 0.3rem;
    font-size: 12px;
  }
}

.layout-file{
  :deep(.vue-office-docx .docx-wrapper){
    padding:30px 10px !important;
  }
   :deep(.vue-office-docx .docx-wrapper>section.docx){
      padding: 10px!important;
      width: 100%!important
  }
}

</style>
