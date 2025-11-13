<template>
  <div class="Gu-home">
    <div class="title">AI说明书AIGC平台</div>
    <div class="cue-word">
      <div class="word">
        <el-icon class="word-svg" :size="12" color="#ffffff">
          <Select />
        </el-icon>
        已连接 业务数据库
      </div>
      <div class="word">
        <el-icon class="word-svg" :size="12" color="#ffffff">
          <Select />
        </el-icon>
        已连接 业务知识库
      </div>
    </div>
    <!-- 输入栏 -->
    <div class="search">
      <img src="/images/home/png-AI.png" alt="" />
      <div class="search-input">
        <el-input
          class="search-input-inner"
          placeholder="请输入你的问题"
          v-model="searchValue"
          @keydown="handleKeydown"
          ref="inputRef"
        ></el-input>
      </div>
      <div class="send" @click="send">发送</div>
    </div>
    <div class="search-tips">
      <span>试试输入：</span>
      <span
        class="tips"
        v-for="item in randomTips"
        @click="toChat(item.question)"
        >{{ item.question }}</span
      >
    </div>
    <div class="content">
      <div class="content-title">智系列</div>
      <div class="enterprise-knowledge">
        <div
          v-for="(item, index) in enterpriseList"
          class="enterprise-center"
          @click="toPage(item.route)"
        >
          <div class="enterprise-center-item" v-if="item.route">
            <div class="enterprise-center-item-img">
              <img :src="item.url" alt="" />
            </div>
            <div
              style="
                width: 30px;
                height: 4px;
                color: #ddd;
                background: #e4f0ff;
                position: relative;
                margin-left: 23px;
                bottom: 10px;
              "
            ></div>
            <p>
              {{ item.name }}
            </p>
          </div>
          <el-popover
            v-else
            placement="top-start"
            :width="100"
            trigger="hover"
            content="即将上线"
          >
            <template #reference>
              <div class="enterprise-center-item">
                <div class="enterprise-center-item-img">
                  <img :src="item.url" alt="" />
                </div>
                <div
                  style="
                    width: 30px;
                    height: 4px;
                    color: #ddd;
                    background: #e4f0ff;
                    position: relative;
                    margin-left: 23px;
                    bottom: 10px;
                  "
                ></div>
                <p>
                  {{ item.name }}
                </p>
              </div>
            </template>
          </el-popover>
        </div>
      </div>
      <ReportForm />

      <div class="content-title">智见中心</div>
      <div class="zhi-center">
        <div class="zhi-center-title">CA GPT</div>
        <div class="zhi-center-content">
          <el-popover
            placement="top-start"
            :width="100"
            trigger="hover"
            content="即将上线"
            v-for="(item, index) in caGpt"
            :key="index"
          >
            <template #reference>
              <div class="zhi-center-item">
                <img :src="item.url" alt="" />
                {{ item.name }}
              </div>
            </template>
          </el-popover>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import ReportForm from '../components/reportForm.vue'
import { tipsList } from '@/utils/aiTips'

const router = useRouter()
const tips = ref(tipsList)
const randomTips = computed(() => {
  // 创建数组的深拷贝
  const tipsCopy = tips.value.map((item) => ({ ...item }))
  // 打乱数组顺序
  for (let i = tipsCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tipsCopy[i], tipsCopy[j]] = [tipsCopy[j], tipsCopy[i]] // 交换元素
  }
  // 返回随机的3条数据
  return tipsCopy.slice(0, 3)
})
const enterpriseList = ref([
  {
    name: '知识库管理',
    url: '/images/Glass/Paper@2x.png',
    route: '/knowledge/warehouse',
  },
  {
    name: '小智读报告',
    url: '/images/Glass/Folder@2x.png',
    route: '/knowledge/assistant',
  },
  { name: '企业知识问答', url: '/images/Glass/Menu@2x.png', route: '/migpt' },
  {
    name: '智写作',
    url: '/images/Glass/Edit@2x.png',
    route: '/smartcreation/penandink',
  },
  {
    name: '智绘画',
    url: '/images/Glass/Gallery@2x.png',
    route: '/smartcreation/draw',
  },
  {
    name: '智解析',
    url: '/images/Glass/Search@2x.png',
    route: '/smartcreation/parsing',
  },
  // {
  //   name: "慧写作",
  //   url: "/images/home/order.png",
  //   route: "/smartcreation/penandink",
  // },
])
const caGpt = ref([
  { name: '用户洞见', url: '/images/home/eye.png' },
  { name: '线索培育', url: '/images/home/clue.png' },
  { name: '舆情查打', url: '/images/home/sentiment.png' },
  { name: '主动关怀', url: '/images/home/care.png' },
  { name: '销售话术', url: '/images/home/sale.png' },
  { name: '智慧语音', url: '/images/home/voice.png' },
  { name: '智能工单', url: '/images/home/order.png' },
  // {
  //   name: "慧写作",
  //   url: "/images/home/order.png",
  //   route: "/smartcreation/penandink",
  // },
])
const miGpt = ref([])
const inputRef = ref(null)

onMounted(() => {
  nextTick(() => {
    inputRef.value.focus()
  })
})
const searchValue = ref('')
function handleKeydown(event) {
  if (event.keyCode === 13) {
    // 回车键的键盘码是13
    send()
  }
}
async function getList() {
  const response = await request.get(
    '/system/report/list?pageNum=1&pageSize=12'
  )
  if (response.code == 200) {
    miGpt.value = response.rows
    console.log(miGpt)
    // codeUrl.value = response.img;
    // uuid.value = response.uuid;
  }
}
getList()
const send = () => {
  if (searchValue.value) {
    toChat(searchValue.value)
  }
}
const toPage = (url, name) => {
  router.push(url)
}
const toChat = (msg) => {
  router.push({
    path: '/michat',
    query: {
      msg: encodeURIComponent(msg)
    }
  })
}
</script>

<style lang="less" scoped>
.Gu-home {
  overflow-y: scroll;

  .title {
    font-family: Source Han Sans CN, Source Han Sans CN;
    font-weight: 800;
    font-size: 42px;
    color: #021f51;
    line-height: 60px;
    text-align: left;
    font-style: normal;
    text-transform: none;
    text-align: center;
    margin-top: 50px;
  }

  .cue-word {
    display: flex;
    align-items: center;
    /* 垂直居中 */
    justify-content: center;
    /* 水平居中 */
    width: auto;
    margin: 12px auto;
    width: 330px;

    .word {
      display: flex;
      align-items: center;
      /* 垂直居中 */
      justify-content: center;
      /* 水平居中 */
      background: #24b253;
      border-radius: 14px 14px 14px 14px;
      border: 1px solid #24b253;
      font-weight: 400;
      font-size: 12px;
      color: #ffffff;
      padding: 2px 14px;
      margin-right: 16px;
    }

    .word-svg {
      margin-right: 5px;
    }
  }

  .search {
    width: 800px;
    height: 64px;
    background-image: url("/images/home/input.png");
    background-size: 100%;
    background-position: center;
    background-repeat: no-repeat;
    margin: 40px auto 0;
    display: flex;
    align-items: center;
    /* 垂直居中 */
    justify-content: center;
    /* 水平居中 */
    padding-left: 16px;

    .send {
      width: 80px;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }

    img {
      width: 48px;
      height: 48px;
    }

    .search-input {
      flex: 1;
      margin-right: 80px;
    }

    .search-input-inner {
      height: 64px;
      --el-input-bg-color: transparent;
      background-color: transparent;
      box-shadow: none;
      background-color: transparent !important;
      /* 强制覆盖样式 */
      border: 0 !important;
    }

    box-shadow .search-input-inner:focus {
      border-color: transparent !important;
      /* 聚焦时的边框颜色 */
    }
  }

  .search-tips {
    min-width: 800px;
    font-weight: 400;
    font-size: 14px;
    color: #6b7380;
    margin: 16px auto;
    text-align: left;
    display: table;
    .tips {
      cursor: pointer;
    }

    span {
      margin-right: 16px;
    }
  }

  .search-tips .tips:hover {
    color: #021f51;
  }

  .content {
    width: 1200px;
    margin: 50px auto 0;

    .content-title {
      font-weight: bold;
      font-size: 18px;
      color: #272b33;
      line-height: 21px;
      text-align: left;
      margin-bottom: 16px;
    }

    .enterprise-knowledge {
      margin-bottom: 48px;
      overflow: hidden;
      p {
        padding-left: 23px;
        font-size: 17px;
      }
      .enterprise-center {
        width: 130px;
        float: left;
        margin-right: 20px;
        overflow: hidden;
        background-color: #fff;
        width: 165px;
        display: flex;
        flex-direction: column; /* 设置为列方向 */
        justify-content: left; /* 垂直居中对齐 */
        align-items: left;
        height: 170px;
        border-radius: 10px;
        font-weight: bold;
        cursor: pointer;
        text-align: left;
        margin-bottom: 20px;
      }
      .enterprise-center:hover {
        box-shadow: var(--el-box-shadow-light);
      }
      .enterprise-center-item {
        .enterprise-center-item-img {
          height: 80px;
          overflow: hidden;
          margin: 12px 0 26px;
          margin-left: 10px;

          img {
            width: 80px;
            display: block;
          }
        }
      }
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
      gap: 20px;

      .generate-report-item {
        width: 220px;
        height: 172px;
        overflow: hidden;
        border-radius: 10px;
        background: #fff;
        cursor: pointer;

        img {
          width: 220px;
          height: 124px;
        }

        .generate-report-item-bottom {
          line-height: 48px;
          display: flex;
          align-items: center;
          /* 垂直居中 */
          justify-content: center;
          /* 水平居中 */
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
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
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
      }
      .generate-export {
        background-image: url("/images/home/import.png");
        background-size: 100%;
        background-position: center;
        background-repeat: no-repeat;
        border-radius: 0%;
        display: flex;
        align-items: center;
        /* 垂直居中 */
        justify-content: center;
        /* 水平居中 */
        flex-direction: column;

        /* 设置为纵向排列 */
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

    .zhi-center {
      width: 1200px;
      background: linear-gradient(180deg, #d9ecff 0%, #ffffff 100%);
      border-radius: 8px 8px 8px 8px;
      border: 1px solid #ffffff;
      padding: 24px 16px;
      margin-bottom: 30px;
      .zhi-center-title {
        font-weight: bold;
        font-size: 18px;
        color: #272b33;
      }

      .zhi-center-content {
        display: flex;
        align-items: center;
        /* 垂直居中 */
        justify-content: center;

        /* 水平居中 */
        .zhi-center-item {
          cursor: pointer;
          flex: 1;
          line-height: 50px;

          img {
            width: 24px;
            height: 24px;
          }
        }
      }
    }
  }
}

.mobile {
  height: 100%;
}
</style>
<style lang="less">
.search-input {
  .el-input__wrapper {
    box-shadow: none;
  }

  .el-input__wrapper.is-focus {
    box-shadow: none !important;
  }

  .el-input__wrapper:hover {
    box-shadow: none !important;
  }
}
</style>
