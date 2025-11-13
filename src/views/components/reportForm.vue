<template>
  <div class="Gu-report">
    <div class="content-title">AI  研究报告生成助手</div>
    <div class="generate-report">
      <div
        class="generate-report-item"
        v-for="item in miGpt"
        @click="toPage(item.filePath,item.name)"
      >
      <div class="editppt" @click.stop="toPdf(item.filePath, item.id)">
        <el-icon><Edit /></el-icon>
        </div>
      
        <div class="delete" @click.stop="deleteReport(item.id)">
          <el-icon><DeleteFilled /></el-icon>
        </div>
        <img :src="item.image" alt="" />
        <div class="generate-report-item-bottom">
          <div class="pdf">
            <img src="/images/home/file-pdf.png" />
          </div>
          <el-tooltip class="box-item" effect="dark" :content="item.name" placement="bottom">
            <div class="pdf-name">{{ item.name }}</div>
          </el-tooltip>
          <!-- <img class="next" src="/images/home/next.png" /> -->
        </div>
      </div>
      <div class="generate-report-item generate-export" @click="toPdf('')">
        <img src="/images/home/add.png" alt="" />
        <p>创建报告模版</p>
      </div>
      <!-- <div class="generate-report-item generate-export" @click="openDialog">
        <img src="/images/home/add.png" alt="" />
        <p>导入报告模版</p>
      </div> -->
    </div>
    <!-- 导入json -->
    <el-dialog v-model="dialogVisible" title="导入JSON模板">
      <el-form :model="form" :rules="rules" ref="jsonForm">
        <el-form-item label="JSON模板" prop="jsonInput" required>
          <el-input
            type="textarea"
            v-model="form.jsonInput"
            autosize
            placeholder="请输入有效的 JSON 字符串"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitForm">提交</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>
import { ElMessageBox } from 'element-plus'
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store'
const store = useSlidesStore()

const router = useRouter()
const miGpt = ref([])

const dialogVisible = ref(false)
const form = ref({
  jsonInput: '',
})
const rules = ref({
  jsonInput: [
    { required: true, message: '请输入 JSON 字符串', trigger: 'blur' },
  ],
})
const toPage = (url, name) => {
  router.push('/chatppt?p=' + encodeURIComponent(url) + '&name=' + name)
}
const toPdf = (data, id) => {
  console.log(data, '----data')
  if (data) {
    sessionStorage.setItem('fileUuid', data)
  }
  else {
    sessionStorage.setItem('fileUuid', '')
  }
  if (id) {
    router.push('/pdfdome?id=' + id + '&url=' + encodeURIComponent(data))
  }
  else {
    router.push('/pdfdome')
  }
}
const openDialog = () => {
  dialogVisible.value = true
}
const jsonForm = ref(null)

onMounted(() => {
  getReport()
})
// 删除
const deleteReport = (id) => {
  // 弹出确认框
  ElMessageBox.confirm('此操作将永久删除该文件, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      // 用户点击确定
      // 在这里执行删除操作
      request.delete('/system/report/' + id)
        .then((response) => {
          // 假设 response.data 包含从服务器返回的 token
          if (response.code !== 200) {
          }
          else {
            getReport()
            ElMessage.success('删除成功')
          }
        })
        .catch((error) => {})
    })
    .catch(() => {
      // 用户点击取消
      console.log('取消删除')
    })
}
const submitForm = async () => {
  if (jsonForm.value) {
    const isFormValid = await jsonForm.value.validate()

    if (isFormValid) {
      try {
        const jsonData = JSON.parse(form.value.jsonInput)
        const jsonString = JSON.stringify(jsonData)

        // 将 JSON 字符串转换为 Blob 对象
        const blob = new Blob([jsonString], { type: 'application/json' })

        // 创建 File 对象
        const file = new File([blob], 'data.json', {
          type: 'application/json',
        })
        // 发送文件到后端
        const formData = new FormData()
        formData.append('file', file)
        request
          .post('/api/file/upload', formData)
          .then((response) => {
            // 假设 response.data 包含从服务器返回的 token
            if (response.code !== 200) {
              ElMessage.error(response.msg)
            }
            else {
              dialogVisible.value = false
              ElMessage.success('导入成功')
            }
          })
          .catch((error) => {})
      }
      catch (e) {
        ElMessage.error('请输入有效的 JSON 字符串')
      }
    }
  }
}


const validateJSON = (rule, value, callback) => {
  try {
    JSON.parse(value)
    callback()
  }
  catch {
    callback(new Error('请输入有效的 JSON 字符串'))
  }
}

function getReport() {
  request.get('/system/report/list').then((response) => {
    if (response.code !== 200) {
      ElMessage.error(response.msg)
    }
    else {
      miGpt.value = response.rows
    }
  })
}
</script>

<style lang="less" scoped>
.Gu-report {
  overflow-y: scroll;
  .delete {
    position: absolute;
    right: 10px;
    top: 10px;
    font-size: 25px;
    color: #021f51;
    display: none;
  }
.editppt{
  position: absolute;
    left: 10px;
    top: 10px;
    font-size: 25px;
    color: #021f51;
    display: none;
}
  .content-title {
    font-weight: bold;
    font-size: 18px;
    color: #272b33;
    line-height: 21px;
    text-align: left;
    margin-bottom: 16px;
  }
  .enterprise-knowledge {
    display: flex;
    justify-content: space-between;
    margin-bottom: 48px;
    .enterprise-knowledge-item {
      width: 384px;
      height: 72px;
      border-radius: 0px 0px 0px 0px;
      line-height: 72px;
      font-weight: bold;
      font-size: 18px;
      color: #272b33;
      padding-left: 24px;
      background-image: url("/images/home/EnterpriseKnowledge.png");
      background-size: 100%;
      background-position: center;
      background-repeat: no-repeat;
      cursor: pointer;
    }
    .enterprise-knowledge-item:nth-child(2) {
      background-image: url("/images/home/baogao.png");
    }
    .enterprise-knowledge-item:nth-child(3) {
      background-image: url("/images/home/zhishi.png");
    }
  }
  .generate-report {
    display: flex;
    margin-bottom: 49px;
    flex-wrap: wrap; /* 允许项目换行 */
    gap: 20px;
    .generate-report-item {
      // width: 220px;
      // height: 172px;
      width: 170px;
      height: 143px;
      overflow: hidden;
      border-radius: 10px;
      background: #fff;
      cursor: pointer;
      margin-bottom: 24px;
      position: relative;
      img {
        width: 100%;
        height: auto;
      }
      .generate-report-item-bottom {
        line-height: 48px;
        display: flex;
        align-items: center; /* 垂直居中 */
        justify-content: center; /* 水平居中 */
        padding: 0 16px;
        .pdf {
          img {
            width: 18px;
            height: 18px;
          }

          margin-right: 4px;
        }
        .pdf-name {
          flex: 1;
          // text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 15px;
        }
        .next {
          width: 20px;
          height: 20px;
          margin-left: 15px;
        }
      }
    }

    .generate-report-item:hover {
      box-shadow: var(--el-box-shadow-light);

      .delete {
        display: block;
      }
      .editppt{
        display: block;
      }
    }

    .generate-export {
      background-image: url("/images/home/import.png");
      background-size: 100% 100%;
      background-position: center;
      background-repeat: no-repeat;
      border-radius: 0%;
      display: flex;
      align-items: center; /* 垂直居中 */
      justify-content: center; /* 水平居中 */
      flex-direction: column; /* 设置为纵向排列 */
      p {
        font-weight: 400;
        font-size: 16px;
        color: #021f51;
      }
      img {
        width: 48px;
        height: 48px;
      }
    }
  }
}
</style>
