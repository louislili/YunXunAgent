<template>
  <div style="width: 95%; margin: 0 auto">
    <div class="dataSources" v-if="messageJson.length !== 0">
      <div class="dataSources-type-box">
        <div class="dataSources-type">查询到{{ messageJson.length }}个知识点并总结：</div>
        <div class="dataSources-type-btn" v-if="messageJson.length > 2">
          <div class="flex-center" v-if="!showMore" @click="changMessageJsonList(true)">
            展开<el-icon class="rotateDown90"><DArrowRight /></el-icon>
          </div>
          <div v-if="showMore" @click="changMessageJsonList(false)">
            收起<el-icon class="rotateUp90"><DArrowRight /></el-icon>
          </div>
        </div>
      </div>
      <div class="dataSources-list">
        <el-row :gutter="20">
          <el-col :span="12" v-for="(item, index) in messageJsonVisible" :key="index">
            <div class="dataSources-item" @click="
                  () => {
                    clickmessageJson(item.sourceName || item.title, item.q || item.content, item)
                  }
                ">
              <div
                class="dataSources-item-title"
                
              >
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
        <!-- <div v-html="markdown.render(overlap_content)"></div> -->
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
  // messageJson: Array,
  messageJson: {
    type: Array,
    default: () => [],
  },
})

const messageJsonVisible = ref([])
const showMore = ref(false)
watch(
  () => props.messageJson,
  (val) => {
    messageJsonVisible.value = val.slice(0, 2)
  },
  { immediate: true }
)
const changMessageJsonList = (show) => {
  showMore.value = show
  messageJsonVisible.value = show ? props.messageJson : props.messageJson.slice(0, 2)
}

// 变量声明
const clickmessageJson = (title, data, item) => {
  console.log(item)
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
.typewriter {
}

.message {
  margin-bottom: 10px;
}

.dataSources {
  border-top: 1px solid #d3dae5;
  margin: 16px 0;
  padding-top: 16px;
  .dataSources-type-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .dataSources-type-btn {
      cursor: pointer;
      font-size: 14px;
      color: #021f51;
      .flex-center {
        display: flex;
        align-items: center;
      }
      .rotateUp90 {
        transform: rotate(-90deg);
        margin-left: 4px;
      }
      .rotateDown90 {
        transform: rotate(90deg);
        margin-left: 4px;
      }
    }
  }

  .dataSources-type {
    margin-bottom: 16px;
  }

  .dataSources-list {
    .dataSources-item {
      width: 100%;
      background: #f5f7fa;
      border-radius: 4px 4px 4px 4px;
      border: 1px solid #d3dae5;
      padding: 0 24px;
      margin: 0 0 10px 0;
      cursor: pointer;

      .dataSources-item-title {
        font-size: 14px;
        color: #272b33;
        line-height: 40px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-weight: 400;
        font-size: 14px;
        color: #272b33;
        margin-bottom: -10px;
      }
      .dataSources-item-no-link {
        font-weight: 400;
        font-size: 12px;
        color: #a8b0bc;
        line-height: 30px;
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
        color: #021f51;
      }
      .dataSources-item-url {
        font-size: 12px;
        color: #a8b0bc;
      }
    }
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
</style>
