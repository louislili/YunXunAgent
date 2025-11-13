<template>
  <div class="typewriter-main">
    <div class="dataSources" v-if="messageJson.length !== 0">
      <div class="dataSources-type-box">
        <!-- 
        <img src="@/assets/images/home/icon-duihua-active.png" alt="" />
        -->
        <div class="dataSources-type">查询到{{ messageJson.length }}个知识点并总结</div>
        <div class="dataSources-type-btn cursor-pointer" v-if="messageJson.length > showNumber">
          <div class="flex-center" v-if="!showMore" @click="changMessageJsonList(true)">
            展开<el-icon><ArrowDown /></el-icon>
          </div>
          <div class="flex-center" v-if="showMore" @click="changMessageJsonList(false)">
            收起<el-icon><ArrowUp /></el-icon>
          </div>
        </div>
      </div>
      <div class="dataSources-list">
        <el-row :gutter="12">
          <el-col :span="colSpan" v-for="(item, index) in messageJsonVisible" :key="index">
            <div
              class="dataSources-item"
              @click="
                () => {
                  clickmessageJson(item.sourceName || item.title, item.a || item.q || item.content, item)
                }
              "
            >
              <div class="dataSources-item-title">
                {{ item.sourceName || item.title }}
              </div>

              <div class="dataSources-item-link" v-if="item.link" @click.stop="goLink(item.link)">
                {{ item.link }}
              </div>
              <div class="dataSources-item-no-link" v-else-if="!item.link">
                {{ item.content || item.q }}
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
    <el-drawer v-model="drawer" :title="overlap_Titem" :with-header="true" :show-close="false" style="border-bottom: 1px solid #dde2eb">
      <el-card class="box-card">
        <v-md-preview class="md-preview-css" :text="overlap_content"></v-md-preview>
      </el-card>
    </el-drawer>
  </div>
</template>

<script setup>
import MarkdownIt from 'markdown-it'
const markdown = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})
import { ref, onMounted, defineProps, nextTick, watch } from 'vue'
import request from '@/utils/request'
import axios from 'axios'
const drawer = ref(false)
const overlap_content = ref('')
const overlap_Titem = ref('')

// 定义 props
const props = defineProps({
  messageJson: {
    type: Array,
    default: () => [],
  },
  colSpan: {
    type: Number,
    default: 12,
  },
  showNumber: {
    type: Number,
    default: 2,
  },
})

const messageJsonVisible = ref([])
const showMore = ref(false)
watch(
  () => props.messageJson,
  (val) => {
    messageJsonVisible.value = val.slice(0, props.showNumber)
  },
  { immediate: true }
)
const changMessageJsonList = (show) => {
  showMore.value = show
  messageJsonVisible.value = show ? props.messageJson : props.messageJson.slice(0, props.showNumber)
}

// 变量声明
const clickmessageJson = (title, data, item) => {
  console.log(item)
  console.log(data)
  
  overlap_Titem.value = title
  overlap_content.value = data
  // overlap_content.value = data.replace(/\\n/g, '<br>')
  drawer.value = true
}
const goLink = (link) => {
  window.open(link)
}
// 生命周期钩子
</script>

<style lang="less" scoped>
.typewriter-main {
  .message {
    margin-bottom: 10px;
  }

  .dataSources {
    background: #f6f6f6;
    border-radius: 16px;
    padding: 14px 16px;
    box-sizing: border-box;
    .dataSources-type-box {
      display: flex;
      align-items: center;
      margin-bottom: 19px;
      img {
        width: 24px;
        height: 24px;
        margin-right: 8px;
      }
      .dataSources-type-btn {
        cursor: pointer;
        font-size: 13px;
        color: #6624bc;
        line-height: 18px;
        margin-left: 7px;
        white-space: nowrap;
        .flex-center {
          display: flex;
          align-items: center;
        }
      }
    }

    .dataSources-type {
      font-size: 13px;
      color: #2c2c36;
      line-height: 18px;
    }

    .dataSources-list {
      .dataSources-item {
        width: 100%;
        background: #ffffff;
        border-radius: 8px;
        padding: 12px 16px;
        margin: 0 0 10px 0;
        cursor: pointer;
        box-sizing: border-box;

        .dataSources-item-title {
          font-family: AlibabaPuHuiTi_2_85_Bold;
          font-size: 14px;
          color: #2c2c36;
          line-height: 20px;
          margin-bottom: 2px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-weight: 400;
        }
        .dataSources-item-no-link {
          font-size: 12px;
          color: #97a1a5;
          line-height: 17px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .dataSources-item-link {
          font-weight: 400;
          font-size: 12px;
          color: #a8b0bc;
          line-height: 30px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .dataSources-item-link:hover {
          color: #6624bc;
        }
        .dataSources-item-url {
          font-size: 12px;
          color: #a8b0bc;
        }
      }
      //   .dataSources-item:hover {
      //     border: 1px solid #6624bc !important;
      //     box-sizing: border-box;
      //   }
    }
  }
  :deep(.el-drawer__header) {
    background: #ffffff;
    border-bottom: 1px solid #dde2eb;
    padding: 20px !important;
    box-sizing: border-box;
    font-weight: 500;
    font-size: 14px;
    line-height: 22px;
    margin-bottom: 0 !important;
  }
  .drawer_box {
    margin: 20px 0 0 0;
  }
}
</style>
<style lang="less"></style>
