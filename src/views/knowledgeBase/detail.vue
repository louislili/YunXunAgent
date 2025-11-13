<template>
  <div class="intelligent-app">
    <RightHeader class="flex-row-center" :breadcrumb="breadcrumb" />
    <div class="mt17 mb20 top-content">
      <div class="flex-row-center file-text">
        <img src="@/assets/images/interact/icon-file.png" />
        <div>文件（{{ total }}）</div>
      </div>
      <div class="flex-row-center">
        <el-input class="search-input mr8" v-model="searchValue" placeholder="搜索关键词">
          <template #prefix>
            <el-icon class="el-input__icon"><search /></el-icon>
          </template>
        </el-input>
        <el-upload limit="1" :auto-upload="false" :before-upload="beforeUpload" :on-change="uploadChat" :accept="acceptTypes" ref="uploadRef" :show-file-list="false">
          <div class="upload-btn">
            <img src="@/assets/images/home/icon-plus.png" alt="" />
            <div class="ml8">新建/导入</div>
          </div>
        </el-upload>
      </div>
    </div>
    <el-table :data="dataList">
      <el-table-column prop="userName" label="名称"></el-table-column>
      <el-table-column prop="nickName" label="训练模式"></el-table-column>
      <el-table-column prop="nickName" label="创建/更新时间"></el-table-column>
      <el-table-column prop="nickName" label="状态">
        <el-tag type="primary" effect="light">已就绪</el-tag>
      </el-table-column>
      <el-table-column label="启用">
        <template #default="{ row }">
          <el-switch v-model="row.status" @change="toggleStatus(row)"></el-switch>
        </template>
      </el-table-column>
    </el-table>
    <div class="mt24 flex-row-center" style="justify-content: center">
      <el-pagination v-if="total > 0" @current-change="handlePageChange" :current-page="currentPage" :page-size="10" background layout="total,prev, pager, next,jumper" :total="total"> </el-pagination>
    </div>
  </div>
</template>
<script setup>
import request from '@/utils/request'
import RightHeader from '@/layouts/RightHeader.vue'
import noPermissionTips from '@/views/components/newCom/noPermissionTips.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const breadcrumb = ref([{ name: '说明书管理', path: '/knowledgeBase' }, { name: '全部知识库', path: '/allKnowledgeBase' }, { name: '汽车行业经典知识库' }])

const searchValue = ref('')
const dataList = ref([])
const currentPage = ref(1)
const total = ref(0)

async function getdata() {
  const response = await request.get('/system/user/list?pageSize=10&pageNum=1')

  if (response.code === 200) {
    dataList.value = response.rows
    total.value = response.total
  }
}
// 分页变化
const handlePageChange = (newPage) => {
  currentPage.value = newPage
  // 这里可以添加分页逻辑，例如更改currentPage.value或请求新数据
}
const toggleStatus = (row) => {}
getdata()
</script>
<style scoped lang="scss">
.intelligent-app {
  padding: 32px 56px;
  box-sizing: border-box;
  .top-content {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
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
        background-color: #d6dedf;
        opacity: 0.43;
      }
    }
    .upload-btn {
      width: 105px;
      height: 32px;
      background: #6624bc;
      border-radius: 8px;
      text-align: center;
      line-height: 32px;
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 15px;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      img {
        width: 10px;
        height: 10px;
      }
    }
  }

  .intelligent-app-topbox {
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
  .intelligent-app-content {
    display: flex;
    flex-wrap: wrap;
    .intelligent-app-content-item + .intelligent-app-content-item {
      margin-bottom: 16px;
    }
  }
  .intelligent-app-content-item:hover {
    border: 1px solid #6624bc !important;
    cursor: pointer;
  }
  .intelligent-app-content-item {
    width: 400px;
    height: 157px;
    padding: 20px 20px 15px 20px;
    box-sizing: border-box;
    border-radius: 16px;
    border: 1px solid rgba(79, 89, 102, 0.2);
    display: flex;
    flex-direction: row;
    margin-right: 16px;
    .intelligent-app-content-item-img {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      margin-right: 16px;
    }
    .intelligent-app-content-item-info {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .title {
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 15px;
        color: #2c2c36;
        line-height: 21px;
        margin-bottom: 3px;
      }
      .doc {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 13px;
        color: #97a1a5;
        line-height: 20px;
      }
      .doc-num {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 12px;
        color: #97a1a5;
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
