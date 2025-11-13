<template>
  <div class="qa">
    <RightHeader class="flex-row-center" :breadcrumb="breadcrumb" />
    <div class="mt12 top-tips">
      <div class="title">{{ currDataSet.name }}</div>
      <div class="flex-row-center">
        <div class="tipsbox">QA数量：{{ total }}</div>
        <!-- 
        <div class="tipsbox">训练模型：{{ currDataSet.vectorModel.name }}</div>
        -->
        <div class="tipsbox">创建时间：{{ dayjs(currDataSet.createTime).format('YYYY-MM-DD HH:mm:ss') }}</div>
      </div>
    </div>
    <div class="mt16 mb20 top-content">
      <div class="qalist-name">切片清单(QA)</div>
      <div class="flex-row-center">
        <el-input class="search-input mr10" v-model="searchValue" placeholder="搜索关键词" clearable @keydown="handleKeydown" @clear="getQadata()">
          <template #prefix>
            <el-icon class="el-input__icon"><search /></el-icon>
          </template>
        </el-input>
        <!-- 
        <div v-loading="loadingdownloadQA" class="download-btn flex-row-center cursor-pointer mr12" @click="downloadQA">
          <el-icon color="#6624bc"><Download /></el-icon>
          <div class="ml8">导出</div>
        </div>
        -->
        <div class="download-btn flex-row-center cursor-pointer mr12" @click="downloadTemplate">
          <el-icon color="#6624bc"><Download /></el-icon>
          <div class="ml8">模版</div>
        </div>
        <UploadFile btnName="批量导入" acceptFileType=".xlsx" :uploadUrl="uploadFileUrl" :uploadData="uploadData" @uploadSuccess="uploadSuccess"></UploadFile>
      </div>
    </div>

    <div class="qa-content" v-loading="loading">
      <div class="qa-content-add">
        <div class="qa-add-css flex-row-center" @click="handleAdd()">
          <img src="@/assets/images/interact/icon-plus.png" alt="" />
          <div class="add-css-text ml8">新增QA</div>
        </div>
      </div>
      <div class="qa-content-item" v-for="(item, index) in dataList" :key="index">
        <div class="qa-content-item-info">
          <div>
            <div class="title">{{ item.q }}</div>
            <!-- <v-md-preview class="doc" :text="item.a"></v-md-preview> -->
            <div class="doc" v-html="item.a"></div>
            <!-- <div class="doc" style="width: 368px">{{ item.a }}</div> -->
          </div>
          <div class="qa-list-box-btn">
            <div class="mr16" @click.stop="handleEdit(item)">
              <img src="@/assets/images/home/icon-edit.png" alt="" />
              <span>修改</span>
            </div>
            <div class="mr16" @click.stop="handleCopy(item)">
              <img src="@/assets/images/interact/icon-copy2-hover.png" alt="" />
              <span>创建副本</span>
            </div>
            <div class="mr16" @click.stop="handleDelete(item)">
              <img src="@/assets/images/home/icon-delete.png" alt="" />
              <span>删除</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt24 flex-row-center" style="justify-content: center">
      <pagination class="my-pagination" v-show="total > 0" :total="total" v-model:page="pageNum" v-model:limit="pageSize" @pagination="getQadata" />
    </div>
  </div>
</template>
<script setup>
import { download } from '@/utils/request'
import { knowledgeDatasetDetail, exportCollectionQa2Word } from '@/api/knowledge.js'
import { listCollectionQa, qaDelete, qaPushData } from '@/api/knowledge_book.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import RightHeader from '@/layouts/RightHeader.vue'
import UploadFile from '@/views/components/newCom/UploadFile.vue'

import { nextTick, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

/**
 * 车书chatType
 */
const CHAT_TYPE_BOOK = 2

const router = useRouter()
const route = useRoute()
const breadcrumb = ref([{ name: '说明书管理', path: '/knowledgeBase' }, { name: 'QA管理' }])

const searchValue = ref('')
const loading = ref(false)
const dataList = ref([])
const pageNum = ref(1)
const pageSize = ref(15)
const total = ref(15)

watch(
  () => route,
  (newVal) => {
    if (newVal.query.id) {
      localStorage.setItem('manageQAId', newVal.query?.id)
    }
  },
  { immediate: true }
)

// 当前知识库
const currDataSet = ref({
  name: '',
  vectorModel: {
    name: '',
  },
})
const collectionQaId = ref(null)

const uploadFileUrl = ref('/knowledge/qa/uploadQaData')
const uploadData = ref({
  chatType: CHAT_TYPE_BOOK,
  collectionId: collectionQaId.value,
})
watch(
  () => collectionQaId.value,
  (newVal) => {
    if (newVal) {
      uploadData.value.collectionId = newVal
    }
  }
)
const uploadSuccess = () => {
  getQadata()
}
const handleAdd = (item) => {
  router.push({
    path: '/knowledgeBase/handleQA',
    query: {
      collectionId: currDataSet.value.collectionFileid,
      collectionQaId: currDataSet.value.collectionQaId,
      datasetId: currDataSet.value.datasetId,
    },
  })
}
const handleEdit = (item) => {
  router.push({
    path: '/knowledgeBase/handleQA',
    query: {
      collectionId: currDataSet.value.collectionFileid,
      collectionQaId: currDataSet.value.collectionQaId,
      dataId: item._id,
      datasetId: currDataSet.value.datasetId,
    },
  })
}

const handleCopy = (item) => {
  const querydata = {
    collectionId: collectionQaId.value,
    data: [
      {
        q: item.q,
        a: item.a,
      },
    ],
  }
  qaPushData(querydata).then((res) => {
    if (res.code === 200) {
      ElMessage.success('复制成功')
      pageNum.value = 1
      getQadata()
    }
  })
}
const handleDelete = (item) => {
  ElMessageBox.confirm('您确定删除吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    qaDelete({
      id: item._id,
      collectionQaId: currDataSet.value.collectionQaId,
    }).then((res) => {
      if (res.code === 200) {
        ElMessage.success('删除成功')
        getQadata()
      }
    })
  })
}
const handleKeydown = (event) => {
  if (event.key === 'Enter') {
    getQadata()
  }
}
// 查询知识库详情
const fetchDetail = async () => {
  loading.value = true
  const data = {
    id: route.query?.id || localStorage.getItem('manageQAId'),
    pageNum: pageNum.value,
    pageSize: pageSize.value,
  }
  await knowledgeDatasetDetail(data)
    .then((res) => {
      if (res.code === 200) {
        loading.value = false
        currDataSet.value = res.data
        collectionQaId.value = res.data.collectionQaId
        getQadata()
      }
    })
    .catch((err) => {
      loading.value = false
    })
}

// 查询知识库qa数据
const getQadata = () => {
  loading.value = true
  const data = {
    collectionId: collectionQaId.value,
    searchText: searchValue.value,
    pageNum: pageNum.value,
    pageSize: pageSize.value,
  }
  setTimeout(() => {
    listCollectionQa(data).then((res) => {
      loading.value = false
      if (res.code === 200) {
        dataList.value = res.rows
        total.value = res.total
      }
    })
  }, 1500)
}
// 分页变化
const handlePageChange = (newPage) => {
  currentPage.value = newPage
  // 这里可以添加分页逻辑，例如更改currentPage.value或请求新数据
}
const loadingdownloadQA = ref(false)
const downloadTemplate = () => {
  const params = {}
  const fileName = 'qa批量上传模板.xlsx'
  download('/knowledge/qa/downloadQaTemplate', params, fileName)
}
const downloadQA = () => {
  loadingdownloadQA.value = true
  const data = {
    collectionId: collectionQaId.value,
    searchText: searchValue.value,
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    chatType: CHAT_TYPE_BOOK,
  }
  const fileName = 'QA切片清单.docx'
  exportCollectionQa2Word(data, fileName)
    .then(() => {
      loadingdownloadQA.value = false
    })
    .catch(() => {
      loadingdownloadQA.value = false
    })
}

onMounted(() => {
  fetchDetail()
})
</script>
<style scoped lang="scss">
.qa {
  padding: 32px 50px;
  box-sizing: border-box;
  .top-tips {
    display: flex;
    justify-content: space-between;
    .title {
      font-family: AlibabaPuHuiTi_2_105_Heavy;
      font-size: 24px;
      color: #2c2c36;
      line-height: 33px;
    }
    .tipsbox {
      font-size: 13px;
      color: #5a6b70;
      // height: 24px;
      padding: 2px 8px;
      border-radius: 8px;
      border: 1px solid rgba(79, 89, 102, 0.12);
      box-sizing: border-box;
      margin-left: 8px;
    }
  }
  .top-content {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    .qalist-name {
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 16px;
      color: #2c2c36;
      line-height: 22px;
    }
    .file-text {
      font-size: 15px;
      color: #2c2c36;
      img {
        width: 16px;
        height: 16px;
        margin-right: 3px;
      }
    }
    .search-input {
      width: 185px;
      height: 32px;
      border-radius: 8px;
      :deep(.el-input__wrapper) {
        border-radius: 8px;
        background-color: #f6f6f6;
        box-shadow: none;
      }
    }
    .download-btn {
      height: 32px;
      background: #ddcbf5;
      border-radius: 8px;
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 14px;
      color: #6624bc;
      padding: 7px 10px;
    }
  }

  .qa-topbox {
    width: 1314px;
    height: 156px;
    border-radius: 16px;
    padding-left: 25px;
    box-sizing: border-box;
    background: url('@/assets/images/cardimg/knowledge-bg.png') no-repeat #f7f7ff;
    background-size: auto 100%;
    background-position: right;
    .title1 {
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 24px;
      color: #0e0755;
      line-height: 33px;
      padding-top: 24px;
      margin-bottom: 7px;
    }
    .title2 {
      font-family: AlibabaPuHuiTi_2_55_Regular;
      font-size: 13px;
      color: #0e0755;
      margin-bottom: 16px;
    }
    .add-box {
      width: 111px;
      height: 32px;
      background: #0e0755;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 14px;
      color: #f7f7ff;
      img {
        width: 12px;
        height: 12px;
        margin-right: 4px;
      }
    }
  }
  .qa-content {
    display: flex;
    flex-wrap: wrap;
    transform: translate(1%, 0);
    // justify-content: space-between;

    .qa-content-add {
      width: 400px;
      height: 138px;
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid rgba(79, 89, 102, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      cursor: pointer;
      .qa-add-css {
        width: 100%;
        justify-content: center;
        .add-css-text {
          font-weight: bold;
          font-size: 14px;
          color: #2c2c36;
        }
        img {
          width: 12px;
          height: 12px;
        }
      }
      &:hover {
        border: 1px solid #6624bc !important;
      }
    }
    // .qa-content-item + .qa-content-item {
    //   margin-bottom: 16px;
    // }
  }
  .qa-content-item {
    width: 400px;
    height: 138px;
    padding: 16px 20px;
    border-radius: 16px;
    display: flex;
    flex-direction: row;
    background: linear-gradient(180deg, #f7f7f7 0%, #ffffff 100%), #f6f6f6;
    border-radius: 16px;
    border: 1px solid rgba(79, 89, 102, 0.2);
    box-sizing: border-box;
    // margin:8px;
    margin-right: 16px;
    margin-bottom: 16px;
    cursor: pointer;
    &:hover {
      background: #edebeb;
      .qa-list-box-btn {
        display: flex !important;
      }
    }

    .qa-content-item-img {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      margin-right: 16px;
    }
    .qa-content-item-info {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      .title {
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 15px;
        color: #2c2c36;
        line-height: 21px;
        margin-bottom: 3px;
        @include ellipsis-multiline(1);
      }
      .doc {
        width: 368px;
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 14px;
        color: #5a6b70;
        line-height: 22px;
        @include ellipsis-multiline(3);
        :deep(img) {
          display: none;
        }
        :deep(video) {
          display: none;
        }
        :deep(audio) {
          display: none;
        }
      }
      .qa-list-box-btn {
        position: absolute;
        bottom: 0;
        width: 380px;
        height: 55px;
        background: linear-gradient(180deg, rgba(237, 235, 235, 0.1) 0%, #edebeb 40%, #edebeb 100%);
        display: flex;
        align-items: flex-end;
        display: none;
        img {
          width: 14px;
          height: 14px;
          margin-right: 6px;
        }
        span {
          font-size: 13px;
          color: #2c2c36;
          line-height: 18px;
        }
      }
    }
  }
}
.el-table {
  --el-table-border-color: #f2f7f9;
  --el-table-header-bg-color: #f2f7f9;
}
</style>
<style>
.el-table .el-table__header-wrapper th {
  font-family: AlibabaPuHuiTi_2_85_Bold;
  font-size: 12px;
  color: #5a6b70;
}
</style>
