<template>
  <div class="intelligent-app">
    <RightHeader class="flex-row-center" :breadcrumb="breadcrumb" />
    <div class="intelligent-app-topbox mt24">
      <div class="title1">最强大的知识库，由你来定！</div>
      <div class="title2">用户可以根据自己的需求，上传不同格式的文件和图片等丰富的内容，通过大模型处理和分析多种类型的数据，结合文本和视觉信息</div>
      <noPermissionTips>
        <div class="add-box cursor-pointer">
          <img src="@/assets/images/home/icon-plus.png" alt="" />
          <div>新建知识库</div>
        </div>
      </noPermissionTips>
    </div>
    <div class="mt24">
      <div class="intelligent-app-content">
        <noPermissionTips>
        <div class="intelligent-app-content-item" @click="goDetail()">
          <img class="intelligent-app-content-item-img" src="@/assets/images/cardimg/knoledge-pic1.png" alt="" />
          <div class="intelligent-app-content-item-info">
            <div>
              <div class="title">汽车行业经典知识库</div>
              <div class="doc">记录了汽车从诞生到逐渐成熟的过程1885年德国工程师卡尔・本茨设计了世界上第一辆内燃机驱动的…</div>
            </div>
            <div class="doc-num">10/25</div>
          </div>
        </div>
        </noPermissionTips>
        <noPermissionTips>
        <div class="intelligent-app-content-item" @click="goDetail()">
          <img class="intelligent-app-content-item-img" src="@/assets/images/cardimg/knoledge-pic2.png" alt="" />
          <div class="intelligent-app-content-item-info">
            <div>
              <div class="title">汽车行业经典知识库</div>
              <div class="doc">欢迎来到汽车行业新闻助手，我将为您提供最新、最热门行业新闻。</div>
            </div>
            <div class="doc-num">10/25</div>
          </div>
        </div>
        </noPermissionTips>
        <noPermissionTips>
        <div class="intelligent-app-content-item" @click="goDetail()">
          <img class="intelligent-app-content-item-img" src="@/assets/images/cardimg/knoledge-pic3.png" alt="" />
          <div class="intelligent-app-content-item-info">
            <div>
              <div class="title">myt126汽车改装网</div>
              <div class="doc">我将竭尽所能为您提供专业的汽车改装建议、保养建议和维修建议，帮助您更好地了解和使用您…</div>
            </div>
            <div class="doc-num">10/25</div>
          </div>
        </div>
        </noPermissionTips>

      </div>
    </div>
  </div>
</template>
<script setup>
import RightHeader from '@/layouts/RightHeader.vue'
import noPermissionTips from '@/views/components/newCom/noPermissionTips.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const breadcrumb = ref([{ name: '说明书管理', path: '/knowledgeBase' }, { name: '全部知识库' }])

const goDetail = () => {
  // router.push({
  //   path: '/allKnowledgeDetail',
  // })
}
</script>
<style scoped lang="scss">
.intelligent-app {
  padding: 32px 56px;
  box-sizing: border-box;
  .intelligent-app-topbox {
    width: 100%;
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
    margin-bottom: 16px;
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
</style>
