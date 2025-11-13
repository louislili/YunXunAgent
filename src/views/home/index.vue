<template>
  <div class="chat">
    <RightHeader class="right-header-container" :rightNav="rightNav" />
    <div class="chat-content">
      <div class="chat-content-left" :style="{ width: isFlod ? '0' : '260px', padding: isFlod ? '0px' : '16px' }">
        <div style="font-size: 20px; color: #97a1a5; line-height: 28px; margin-bottom: 9px">对话</div>
        <chatHistory :dialogueList="dialogueList" :getHistory="getHistory" :hasMore="hasMore" />
      </div>
      <div class="fold" @click="foldClick" :style="{ left: isFlod ? '10px' : '270px' }">
        <img :src="isFlod ? IconRight : IconLeft" alt="" />
      </div>
      <div class="chat-content-right" :style="{ width: isFlod ? '100%' : 'calc(100% - 260px)' }">
        <div class="chat-content-right-box">
          <div class="chat-content-right-title">
            <img src="@/assets/images/home/icon-ai.jpg" alt="" />
            <span>你好，我是</span>
            <span class="text1">AI说明书</span>
            <span>,</span>
            <span>您的</span>
            <span class="text2">数据AI智能平台</span>
          </div>
          <div class="mt12 mb22 text3">我可以帮你做这些事：</div>
          <div class="chat-content-right-typebox">
            <div class="typebox-bg">
              <div class="typebox-title">图文专业知识召回</div>
              <!-- <div class="typebox-num">{{ knowledgeListData[2]?.count }}000+</div> -->
              <div class="typebox-num">5000+</div>
              <el-scrollbar class="typebox-pic-text-box">
                <div v-if="imageTextList.length" :infinite-scroll-distance="100">
                  <div class="typebox-pic-text" v-for="(item, index) in imageTextList" :key="index" @click="slideClick(item.q)">
                    <img
                      :src="item.image ? item.image : 'https://your-oss-bucket.oss-cn-region.aliyuncs.com/your-folder/default-image.jpg'"
                      alt=""
                    />
                    <div class="typebox-pic-text-name">{{ item.q }}</div>
                  </div>
                </div>
              </el-scrollbar>
            </div>
            <div class="typebox-bg">
              <div class="typebox-title">视频内容召回</div>
              <!-- <div class="typebox-num">{{ knowledgeListData[3]?.count }}000+</div> -->
              <div class="typebox-num">3000+</div>
              <div class="carousel-box" v-if="videoContentList.length">
                <carousel-3d :display="3" :width="115" :inverseScaling="200" :perspective="30" :animationSpeed="1000">
                  <slide v-for="(slide, i) in videoContentList" :index="i" :key="slide.id" @click="slideClick(slide.q)">
                    <img :src="slide.image ? slide.image : ''" class="carousel-img cursor-pointer" />
                    <div class="carousel-text">{{ slide.q }}</div>
                  </slide>
                </carousel-3d>
              </div>
            </div>
            <div class="typebox-bg">
              <div class="typebox-title">汽车车书手册智能问答</div>
              <!-- <div class="typebox-num">{{ knowledgeListData[0]?.count }}000+</div> -->
              <div class="typebox-num">500+</div>
              <div class="carbook-img-box">
                <div class="text">{{ carbookName }}</div>
                <img src="@/assets/images/home/car-book.jpg" alt="" />
              </div>
              <div class="carbook-more">
                <div class="carbook-more-text">更多</div>
                <div class="carbook-more-box">
                  <div class="carbook-more-box-item" @click="router.push('/smartcreation/draw')">
                    <img src="@/assets/images/home/aihuitu.png" alt="" />
                    <div>AI绘图</div>
                  </div>
                  <div class="carbook-more-box-item" @click="goKnowledgeBase()">
                    <img src="@/assets/images/home/zhishiku.png" alt="" />
                    <div>知识库</div>
                  </div>
                  <div class="carbook-more-box-item" @click="router.push('/multiDeploy')">
                    <img src="@/assets/images/home/duoduanbushu.png" alt="" />
                    <div>多端部署</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="search-input">
          <searchInput @send="send" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { uniqBy } from 'lodash'
import { knowledgeList, knowledgeListDatasetByItem, listCollectionQa } from '@/api/knowledge.js'
import { computed, ref, onMounted, nextTick } from 'vue'
import chatHistory from '@/views/components/newCom/chatHistory.vue'
import searchInput from '@/views/components/newCom/searchInput.vue'
import RightHeader from '@/layouts/RightHeader.vue'

import { useRouter } from 'vue-router'
const router = useRouter()
import request from '@/utils/request'
import IconLeft from '@/assets/images/home/icon-left.png'
import IconRight from '@/assets/images/home/icon-right.png'
const isFlod = ref(false)
const foldClick = () => {
  isFlod.value = !isFlod.value
}

const rightNav = ref([
  { name: '多端部署', path: '/multiDeploy' },
  { name: '账号管理', path: '/systemsettings' },
])
const knowledgeListData = ref([])
const imageTextList = ref([])
const videoContentList = ref([])
const carbookName = ref('')

const dialogueList = ref([])
const pageNum = ref(1)
const pageSize = ref(15)
const hasMore = ref(true)
const INDEX_IMAGE_TEXT_COLLECTIONID = '67186a9763fd737be8187ce4'

const send = (val) => {
  if (val) {
    toChat(val)
  }
}
const toChat = (msg) => {
  router.push(`/chat?msg=${msg}`)
}
const Title = ref('')
const getHistory = async (p, searchTitle) => {
  if (searchTitle || searchTitle === '') {
    Title.value = searchTitle
  }
  if (p === 1) {
    pageNum.value = 1
    hasMore.value = true
    dialogueList.value = []
  }
  if (!hasMore.value) {
    return
  }
  const response = await request.get(`/knowledge/chat_history/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}&title=${Title.value}`)
  if (response.code === 200) {
    const newRows = response.rows
    const currentData = dialogueList.value
    const combinedData = uniqBy([...currentData, ...newRows], 'id') // 去重

    dialogueList.value = combinedData
    if (response.total === dialogueList.value.length) {
      hasMore.value = false
    }
    else {
      pageNum.value += 1
    }
  }
}

// 知识管理栏目查询
const getKnowledgeList = () => {
  const data = {
    keyword: '',
  }
  knowledgeList(data).then((res) => {
    if (res.code === 200) {
      knowledgeListData.value = res.rows
      if (res.rows.length > 0) {
        const result1 = res.rows.filter((ele) => {
          if (ele.showName === '汽车手册知识库') return ele
        })
        const result2 = res.rows.filter((ele) => {
          if (ele.showName === '图文专业知识库') return ele
        })
        const result3 = res.rows.filter((ele) => {
          if (ele.showName === '视频知识库') return ele
        })
        getKnowledgeListItem(result1[0].id, result1[0].dataId)

        // 首页使用专门的集合
        getCollectionQa(INDEX_IMAGE_TEXT_COLLECTIONID, '图文专业知识库')
        getCollectionQa(result3[0].dataId, '视频知识库')
      }
    }
  })
}
// 根据栏目id查询知识库列表
const getKnowledgeListItem = (itemId, parentId) => {
  const data = {
    itemId: itemId,
    parentId: parentId,
  }
  const query = {
    pageSize: 15,
    pageNum: 1,
  }
  knowledgeListDatasetByItem(query, data).then((res) => {
    if (res.code === 200) {
      carbookName.value = res.rows[0]?.name
    }
  })
}
const getCollectionQa = (collectionId, typeName) => {
  const data = {
    collectionId: collectionId,
    pageNum: 1,
    pageSize: 15,
  }
  listCollectionQa(data).then((res) => {
    if (res.code === 200) {
      if (typeName === '图文专业知识库') {
        imageTextList.value = res.rows
      }
      else if (typeName === '视频知识库') {
        videoContentList.value = res.rows
      }
    }
  })
}
const slideClick = (question) => {
  send(question)
}
// getHistory()
getKnowledgeList()
const goKnowledgeBase = (item) => {
  // ElMessage({
  //   message: '即将上线，敬请期待',
  //   type: 'warning',
  // })
  router.push('/knowledgeBase')
}
</script>

<style scoped lang="scss">
.chat {
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  position: relative;
  .right-header-container {
    z-index: 500;
    position: absolute;
    right: 29px;
    top: 32px;
  }

  .chat-content {
    width: 100%;
    height: 100%;
    display: flex;
    position: relative;

    .chat-content-left {
      overflow-y: scroll;
      box-shadow: inset -1px 0px 0px 0px rgba(0, 0, 0, 0.1);
      padding: 16px;
      box-sizing: border-box;
      // transition: width 0.4s;
      white-space: nowrap;

      .chat-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }

      .chat-search-input {
        margin-top: 24px;
      }

      .chat-dialogue-history {
        .chat-dialogue-item {
          display: flex;
          align-items: center;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          line-height: 50px;
          cursor: pointer;

          img {
            width: 20px;
            margin-right: 5px;
          }
        }
      }
    }
    .fold {
      position: absolute;
      top: 48%;
      // right: -22px;
      z-index: 1000;
      cursor: pointer;
      img {
        width: 16px;
        height: 30px;
        margin-left: 4px;
      }
    }

    .chat-content-right {
      overflow-x: scroll;
      overflow-y: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      background: url('../../assets/images/home/gradient-green-bg.png') no-repeat;
      background-size: 100% 349px;

      @media screen and (min-width: 1441px) {
        .chat-content-right-box {
          margin: 0 auto;
          padding-top: 19.44vh; /* 16vh 不变 */
          width: 1036.8px; /* 864px * 1.2 */
          flex: 1 1 0%;
          height: 100%;
          overflow-y: scroll;
          overflow-x: hidden;

          .chat-content-right-title {
            display: flex;
            align-items: center;
            color: #2c2c36;
            font-size: 25.2px; /* 21px * 1.2 */
            font-weight: bold;
            letter-spacing: 1.2px; /* 1px * 1.2 */
            img {
              width: 32.4px; /* 27px * 1.2 */
              height: 26.4px; /* 22px * 1.2 */
              margin-right: 13.2px; /* 11px * 1.2 */
            }
            .text1 {
              color: #6624bc;
            }
            .text2 {
              background: linear-gradient(136deg, #6624bc 0%, #6b30d6 51%, #ff4827 100%);
              -webkit-background-clip: text;
              background-clip: text;
              -webkit-text-fill-color: transparent;
              text-fill-color: transparent;
              display: inline-block;
            }
          }
          .text3 {
            font-size: 16.8px; /* 14px * 1.2 */
            color: #2c2c36;
            line-height: 24px; /* 20px * 1.2 */
          }
          .chat-content-right-typebox {
            display: flex;
            align-items: center;
            justify-content: space-between;
            .typebox-bg {
              width: 336px; /* 280px * 1.2 */
              height: 372px; /* 310px * 1.2 */
              background: url('@/assets/images/home/home-block-bg.png') no-repeat;
              background-size: 100% 100%;
              padding: 24px; /* 20px * 1.2 */
              .typebox-title {
                font-size: 18px; /* 15px * 1.2 */
                color: #2c2c36;
                line-height: 25.2px; /* 21px * 1.2 */
              }
              .typebox-num {
                font-family: Altinn-DINExp, Altinn-DINExp;
                font-weight: bold;
                font-size: 28.8px; /* 24px * 1.2 */
                color: #6624bc;
                line-height: 31.2px; /* 26px * 1.2 */
                margin-top: 2.4px; /* 2px * 1.2 */
              }
              .carousel-box {
                margin-top: 15.6px; /* 13px * 1.2 */
                height: 246px; /* 205px * 1.2 */
                .carousel-3d-container {
                  height: 246px !important; /* 205px * 1.2 */
                  margin: 0 auto;
                }
                .carousel-3d-slide {
                  width: 138px !important; /* 115px * 1.2 */
                  height: 246px !important; /* 205px * 1.2 */
                  border: none;
                  border-radius: 9.6px; /* 8px * 1.2 */
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                }
                .carousel-3d-slide.current {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms;
                }
                .carousel-3d-slide.right-1 {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms !important;
                  transform: translateX(120px) translateZ(-360px) rotateY(-30deg) !important; /* 100px * 1.2, -300px * 1.2 */
                }
                .carousel-3d-slide.left-1 {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms !important;
                  transform: translateX(-120px) translateZ(-360px) rotateY(30deg) !important; /* -100px * 1.2, -300px * 1.2 */
                }
                .carousel-img {
                  height: 100%;
                  width: 100%;
                  border-radius: 9.6px; /* 8px * 1.2 */
                }
                .carousel-text {
                  position: absolute;
                  bottom: 12px; /* 10px * 1.2 */
                  left: 9.6px; /* 8px * 1.2 */
                  right: 9.6px; /* 8px * 1.2 */
                  font-size: 13.2px; /* 11px * 1.2 */
                  color: #ffffff;
                  line-height: 15.6px; /* 13px * 1.2 */
                }
              }
              .typebox-pic-text-box {
                width: 100%;
                height: 256.8px; /* 214px * 1.2 */
                overflow-y: auto;
                overflow-x: hidden;
                margin-top: 7.2px; /* 6px * 1.2 */
                .typebox-pic-text:hover {
                  border: 1.2px solid #6624bc !important; /* 1px * 1.2 */
                }
                .typebox-pic-text {
                  width: 100%;
                  height: 67.2px; /* 56px * 1.2 */
                  background: rgba(255, 255, 255, 0.7);
                  border-radius: 9.6px; /* 8px * 1.2 */
                  border: 1.2px solid #ffffff; /* 1px * 1.2 */
                  backdrop-filter: blur(12px); /* 10px * 1.2 */
                  display: flex;
                  align-items: center;
                  padding: 0 12px; /* 0 10px * 1.2 */
                  box-sizing: border-box;
                  cursor: pointer;
                  &:not(:last-child) {
                    margin-bottom: 7.2px; /* 6px * 1.2 */
                  }

                  img {
                    width: 48px; /* 40px * 1.2 */
                    height: 48px; /* 40px * 1.2 */
                    border-radius: 12px; /* 10px * 1.2 */
                    margin-right: 13.2px; /* 11px * 1.2 */
                  }
                  .typebox-pic-text-name {
                    font-size: 15.6px; /* 13px * 1.2 */
                    color: #5a6b70;
                    line-height: 21.6px; /* 18px * 1.2 */
                    flex: 1;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                  }
                }
              }
              .carbook-img-box::after {
                content: '';
                position: absolute;
                top: 0px;
                right: 14.4px; /* 12px * 1.2 */
                left: 14.4px; /* 12px * 1.2 */
                height: 7.2px; /* 6px * 1.2 */
                border-top-left-radius: 9.6px; /* 8px * 1.2 */
                border-top-right-radius: 9.6px; /* 8px * 1.2 */
                background-color: #bcbac0;
              }
              .carbook-img-box::before {
                content: '';
                position: absolute;
                top: 7.2px; /* 6px * 1.2 */
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(0deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.59) 100%);
                z-index: 1;
                border-radius: 9.6px; /* 8px * 1.2 */
              }
              .carbook-img-box {
                margin-top: 7.2px; /* 6px * 1.2 */
                position: relative;

                .carbook-img-box-bg {
                  position: absolute;
                  top: 0px;
                  left: 14.4px; /* 12px * 1.2 */
                  width: 258px; /* 215px * 1.2 */
                  height: 60px; /* 50px * 1.2 */
                  border-radius: 9.6px; /* 8px * 1.2 */
                }
                .text {
                  width: 278.4px; /* 232px * 1.2 */
                  padding: 9.6px 10.8px 0 10.8px; /* 8px 9px 0 9px * 1.2 */
                  box-sizing: border-box;
                  position: absolute;
                  font-family: AlibabaPuHuiTi_2_55_Regular;
                  font-size: 15.6px; /* 13px * 1.2 */
                  color: #ffffff;
                  line-height: 21.6px; /* 18px * 1.2 */
                  @include ellipsis-multiline(2);
                  z-index: 10;
                }
                img {
                  z-index: 2;
                  width: 100%;
                  height: 112.8px; /* 94px * 1.2 */
                  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.59) 100%);
                  border-radius: 9.6px; /* 8px * 1.2 */
                  margin-top: 7.2px; /* 6px * 1.2 */
                }
              }
              .carbook-more {
                .carbook-more-text {
                  margin: 15.6px 0 10.8px 0; /* 13px 0 9px 0 * 1.2 */
                  font-size: 15.6px; /* 13px * 1.2 */
                  color: #5a6b70;
                  line-height: 21.6px; /* 18px * 1.2 */
                }
                .carbook-more-box {
                  display: flex;
                  flex-direction: row;
                  align-items: center;
                  justify-content: space-between;
                  .carbook-more-box-item {
                    width: 88.8px; /* 74px * 1.2 */
                    height: 88.8px; /* 74px * 1.2 */
                    background: rgba(255, 255, 255, 0.48);
                    border-radius: 9.6px; /* 8px * 1.2 */
                    border: 1.2px solid #ffffff; /* 1px * 1.2 */
                    backdrop-filter: blur(12px); /* 10px * 1.2 */
                    text-align: center;
                    font-family: AlibabaPuHuiTi_2_55_Regular;
                    font-size: 15.6px; /* 13px * 1.2 */
                    color: #2c2c36;
                    line-height: 21.6px; /* 18px * 1.2 */
                    cursor: pointer;
                    img {
                      width: 24px; /* 20px * 1.2 */
                      height: 24px; /* 20px * 1.2 */
                      margin-top: 22.8px; /* 19px * 1.2 */
                      margin-bottom: 4.8px; /* 4px * 1.2 */
                    }
                  }
                  .carbook-more-box-item:hover {
                    border: 1.164px solid #979797; /* 1px * 1.2 */
                  }
                }
              }
            }
          }
        }
      }
      @media screen and (min-width: 500px) and (max-width: 1440px) {
        .chat-content-right-box {
          margin: 0 auto;
          padding-top: 16vh;
          // padding-top: 167px;
          width: 864px;
          flex: 1 1 0%;
          height: 100%;
          overflow-y: scroll;
          overflow-x: hidden;

          .chat-content-right-title {
            display: flex;
            align-items: center;
            color: #2c2c36;
            font-size: 21px;
            font-weight: bold;
            letter-spacing: 1px;
            img {
              width: 27px;
              height: 22px;
              margin-right: 11px;
            }
            .text1 {
              color: #6624bc;
            }
            .text2 {
              background: linear-gradient(136deg, #6624bc 0%, #6b30d6 51%, #ff4827 100%); /* 应用渐变色背景 */
              -webkit-background-clip: text; /* 使背景色仅应用于文字 */
              background-clip: text;
              -webkit-text-fill-color: transparent; /* 使文字颜色透明，以便看到背景色 */
              text-fill-color: transparent;
              display: inline-block; /* 使元素内联显示 */
            }
          }
          .text3 {
            font-size: 14px;
            color: #2c2c36;
            line-height: 20px;
          }
          .chat-content-right-typebox {
            display: flex;
            align-items: center;
            justify-content: space-between;
            .typebox-bg {
              width: 280px;
              height: 310px;
              background: url('@/assets/images/home/home-block-bg.png') no-repeat;
              background-size: 100% 100%;
              padding: 20px;
              .typebox-title {
                font-size: 15px;
                color: #2c2c36;
                line-height: 21px;
              }
              .typebox-num {
                font-family: Altinn-DINExp, Altinn-DINExp;
                font-weight: bold;
                font-size: 24px;
                color: #6624bc;
                line-height: 26px;
                margin-top: 2px;
              }
              .carousel-box {
                margin-top: 13px;
                height: 205px;
                .carousel-3d-container {
                  height: 205px !important;
                  margin: 0 auto;
                }
                .carousel-3d-slide {
                  width: 115px !important;
                  height: 205px !important;
                  border: none;
                  border-radius: 8px;
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                }
                .carousel-3d-slide.current {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms;
                }
                .carousel-3d-slide.right-1 {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms !important;
                  transform: translateX(100px) translateZ(-300px) rotateY(-30deg) !important;
                }
                .carousel-3d-slide.left-1 {
                  transition: transform 1000ms, opacity 1000ms, visibility 1000ms !important;
                  transform: translateX(-100px) translateZ(-300px) rotateY(30deg) !important;
                }
                .carousel-img {
                  // width: 115px;
                  // height: 205px;
                  height: 100%;
                  width: 100%;
                  border-radius: 8px;
                }
                .carousel-text {
                  position: absolute;
                  bottom: 10px;
                  left: 8px;
                  right: 8px;
                  font-size: 11px;
                  color: #ffffff;
                  line-height: 13px;
                }
              }
              .typebox-pic-text-box {
                width: 100%;
                height: 214px;
                overflow-y: auto;
                overflow-x: hidden;
                margin-top: 6px;
                .typebox-pic-text:hover {
                  border: 1px solid #6624bc !important;
                }
                .typebox-pic-text {
                  width: 100%;
                  height: 56px;
                  background: rgba(255, 255, 255, 0.7);
                  border-radius: 8px;
                  border: 1px solid #ffffff;
                  backdrop-filter: blur(10px);
                  display: flex;
                  align-items: center;
                  // margin-top: 6px;
                  padding: 0 10px;
                  box-sizing: border-box;
                  cursor: pointer;
                  &:not(:last-child) {
                    margin-bottom: 6px;
                  }

                  img {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    margin-right: 11px;
                  }
                  .typebox-pic-text-name {
                    font-size: 13px;
                    color: #5a6b70;
                    line-height: 18px;
                    flex: 1;
                    white-space: nowrap; /* 保持文本在一行显示 */
                    overflow: hidden; /* 隐藏溢出的内容 */
                    text-overflow: ellipsis; /* 显示省略号 */
                  }
                }
              }
              .carbook-img-box::after {
                content: '';
                position: absolute;
                top: 0px;
                right: 12px;
                left: 12px;
                height: 6px;
                border-top-left-radius: 8px;
                border-top-right-radius: 8px;
                background-color: #bcbac0;
              }
              .carbook-img-box::before {
                content: ''; /* 必须设置 content 属性，哪怕它为空 */
                position: absolute; /* 伪元素绝对定位 */
                top: 6px;
                left: 0;
                width: 100%; /* 覆盖整个父元素 */
                height: 100%; /* 覆盖整个父元素 */
                background: linear-gradient(0deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.59) 100%);
                z-index: 1; /* 确保渐变背景在图片上方 */
                border-radius: 8px;
              }
              .carbook-img-box {
                margin-top: 6px;
                position: relative;

                .carbook-img-box-bg {
                  position: absolute;
                  top: 0px;
                  left: 12px;
                  width: 215px;
                  height: 50px;
                  border-radius: 8px;
                  // background-color: #bcbac0;
                  // z-index: 0;
                }
                .text {
                  width: 232px;
                  padding: 8px 9px 0 9px;
                  box-sizing: border-box;
                  position: absolute;
                  font-family: AlibabaPuHuiTi_2_55_Regular;
                  font-size: 13px;
                  color: #ffffff;
                  line-height: 18px;
                  @include ellipsis-multiline(2);
                  z-index: 10;
                }
                img {
                  z-index: 2;
                  width: 100%;
                  height: 94px;
                  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.59) 100%);
                  border-radius: 8px;
                  margin-top: 6px;
                }
              }
              .carbook-more {
                .carbook-more-text {
                  margin: 13px 0 9px 0;
                  font-size: 13px;
                  color: #5a6b70;
                  line-height: 18px;
                }
                .carbook-more-box {
                  display: flex;
                  flex-direction: row;
                  align-items: center;
                  justify-content: space-between;
                  .carbook-more-box-item {
                    width: 74px;
                    height: 74px;
                    background: rgba(255, 255, 255, 0.48);
                    border-radius: 8px;
                    border: 1px solid #ffffff;
                    backdrop-filter: blur(10px);
                    text-align: center;
                    font-family: AlibabaPuHuiTi_2_55_Regular;
                    font-size: 13px;
                    color: #2c2c36;
                    line-height: 18px;
                    cursor: pointer;
                    img {
                      width: 20px;
                      height: 20px;
                      margin-top: 19px;
                      margin-bottom: 4px;
                    }
                  }
                  .carbook-more-box-item:hover {
                    border: 1px solid #979797;
                  }
                }
              }
            }
          }
        }
      }
      .search-input {
        width: 872px;
        margin: 20px auto 32px;
      }
    }
  }
}
</style>
