<template>
  <div>
    <el-upload
      ref="uploadRef"
      :limit="1"
      :accept="acceptFileType"
      :headers="uploadHeaders"
      method="post"
      :data="uploadData"
      :action="uploadFileUrl"
      :on-progress="handleFileUploadProgress"
      :on-success="handleFileSuccess"
      :auto-upload="true"
      :show-file-list="false"
      class="my-upload-css"
      v-loading="isUploading"
    >
      <div class="upload-btn">
        <img src="@/assets/images/home/icon-plus.png" alt="" />
        <span class="ml8">{{ btnName }}</span>
      </div>
      <!-- <div v-if="isUploading" class="upload-loading">
      <i class="el-icon-loading"></i> 上传中...
    </div> -->
    </el-upload>
  </div>
</template>
<script setup>
import { ref, watch, defineEmits, nextTick } from 'vue'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const props = defineProps({
  btnName: {
    type: String,
    default: '',
  },
  uploadUrl: {
    type: String,
    default: '',
  },
  uploadData: {
    type: Object,
    default: () => {},
  },
  acceptFileType: {
    type: String,
    default: '.doc,.docx,.pdf,.xlsx',
  }
})
const uploadHeaders = ref({ Authorization: 'Bearer ' + useUserStore().token })
const uploadFileUrl = ref(null)
const uploadRef = ref(null)
const isUploading = ref(false)

watch(
  () => props.uploadUrl,
  (newVal) => {
    if (newVal) {
      uploadFileUrl.value = import.meta.env.VITE_API_URL + newVal
    }
  },
  { immediate: true }
)

const emit = defineEmits(['uploadSuccess'])
const handleFileSuccess = (response) => {
  if (response.code === 200) {
    ElMessage.success('上传成功')
    setTimeout(() => {
      emit('uploadSuccess')
    }, 500)
  }
  else {
    ElMessage.error(response.msg)
  }
  isUploading.value = false
  uploadRef.value.clearFiles()
}

const handleFileUploadProgress = (event, file, fileList) => {
  isUploading.value = true
}
</script>
<style scoped lang="scss">
.my-upload-css {
  :deep(.el-upload) {
    width: 100%;
  }
  .upload-btn {
    width: 100%;
    height: 32px;
    background: #8c509a;
    border-radius: 8px;
    text-align: center;
    line-height: 32px;
    font-family: AlibabaPuHuiTi_2_85_Bold;
    font-size: 15px;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
    box-sizing: border-box;
    img {
      width: 10px;
      height: 10px;
    }
  }
  .upload-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.8);
  padding: 10px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.el-icon-loading {
  margin-right: 5px;
}
}
</style>
