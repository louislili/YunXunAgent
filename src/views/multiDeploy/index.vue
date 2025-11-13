<template>
  <div class="multi-deploy">
    <RightHeader class="flex-row-center" pageName="多端部署" />
    <div class="mb24 mt16">
      <div class="multi-deploy-title">代码部署</div>
      <div class="multi-deploy-content">
        <div class="multi-deploy-content-item">
          <img class="multi-deploy-content-item-img" src="@/assets/images/cardimg/dllj.png" alt="" />
          <div class="multi-deploy-content-item-info">
            <div>
              <div class="title">独立链接</div>
              <div class="doc">用户打开此链接后可以直接和你的机器人聊天</div>
            </div>
            <div class="flex-row-center btn-group">
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-copy"></div>
                <noPermissionTips>
                  <el-button link disabled>复制链接</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-see"></div>
                <noPermissionTips>
                  <el-button link disabled>预览体验</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-ym"></div>
                <noPermissionTips>
                  <el-button link disabled>域名部署</el-button>
                </noPermissionTips>
              </div>
            </div>
          </div>
        </div>
        <div class="multi-deploy-content-item">
          <img class="multi-deploy-content-item-img" src="@/assets/images/cardimg/wxxcx.png" alt="" />
          <div class="multi-deploy-content-item-info">
            <div>
              <div class="title">微信小程序</div>
              <div class="doc">将机器人应用在微信小程序中</div>
            </div>
            <div class="flex-row-center btn-group">
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-copy"></div>
                <noPermissionTips>
                  <el-button link disabled>获取小程序链接</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-qianru"></div>
                <noPermissionTips>
                  <el-button link disabled>嵌入页面</el-button>
                </noPermissionTips>
              </div>
            </div>
          </div>
        </div>
        <div class="multi-deploy-content-item">
          <img class="multi-deploy-content-item-img" src="@/assets/images/cardimg/tcqr.png" alt="" />
          <div class="multi-deploy-content-item-info">
            <div>
              <div class="title">弹窗嵌入</div>
              <div class="doc">以弹窗的形式嵌入到网页的任何地方</div>
            </div>
            <div class="flex-row-center btn-group">
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-see"></div>
                <noPermissionTips>
                  <el-button link disabled>查看代码</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-yangshi"></div>
                <noPermissionTips>
                  <el-button link disabled>样式管理</el-button>
                </noPermissionTips>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="multi-deploy-title">应用部署</div>
      <div class="multi-deploy-content">
        <div class="multi-deploy-content-item">
          <img class="multi-deploy-content-item-img" src="@/assets/images/cardimg/wxgzh.png" alt="" />
          <div class="multi-deploy-content-item-info">
            <div>
              <div class="title">微信公众号</div>
              <div class="doc">用户打开此链接后可以直接和你的机器人聊天</div>
            </div>
            <div class="flex-row-center btn-group">
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-copy"></div>
                <noPermissionTips>
                  <el-button link disabled>复制链接</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-see"></div>
                <noPermissionTips>
                  <el-button link disabled>预览体验</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-ym"></div>
                <noPermissionTips>
                  <el-button link disabled>域名部署</el-button>
                </noPermissionTips>
              </div>
            </div>
          </div>
        </div>
        <div class="multi-deploy-content-item">
          <img class="multi-deploy-content-item-img" src="@/assets/images/cardimg/fs.png" alt="" />
          <div class="multi-deploy-content-item-info">
            <div>
              <div class="title">飞书</div>
              <div class="doc">将机器人应用在微信小程序中</div>
            </div>
            <div class="flex-row-center btn-group">
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-copy"></div>
                <noPermissionTips>
                  <el-button link disabled>获取小程序链接</el-button>
                </noPermissionTips>
              </div>
              <div class="flex-row-center btn-groun-item">
                <div class="icon-img icon-img-qianru"></div>
                <noPermissionTips>
                  <el-button link disabled>嵌入页面</el-button>
                </noPermissionTips>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import RightHeader from '@/layouts/RightHeader.vue'

import noPermissionTips from '@/views/components/newCom/noPermissionTips.vue'
import { ref } from 'vue'
</script>
<style scoped lang="scss">
.multi-deploy {
  padding: 32px 56px;
  box-sizing: border-box;
  .multi-deploy-title {
    font-family: AlibabaPuHuiTi_2_105_Heavy;
    font-size: 14px;
    color: #5a6b70;
    line-height: 20px;
    margin-bottom: 12px;
  }
  .multi-deploy-content {
    display: flex;
    flex-wrap: wrap;
    .multi-deploy-content-item + .multi-deploy-content-item {
      margin-bottom: 16px;
    }
  }
  .multi-deploy-content-item:hover {
    border: 1px solid #6624bc !important;
  }
  .multi-deploy-content-item {
    width: 400px;
    height: 131px;
    padding: 20px 20px 15px 20px;
    box-sizing: border-box;
    border-radius: 16px;
    border: 1px solid rgba(79, 89, 102, 0.2);
    display: flex;
    flex-direction: row;
    margin-right: 16px;
    .multi-deploy-content-item-img {
      width: 64px;
      height: 64px;
      border-radius: 12px;
      margin-right: 16px;
    }
    .multi-deploy-content-item-info {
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
        font-size: 14px;
        color: #97a1a5;
        line-height: 20px;
      }
      .btn-group {
        .icon-img {
          width: 14px;
          height: 14px;
          margin-right: 5px;
        }
        .icon-img-copy {
          background: url('@/assets/images/interact/icon-copy2.png') no-repeat;
          background-size: 100% 100%;
        }

        .icon-img-see {
          background: url('@/assets/images/interact/icon-see.png') no-repeat;
          background-size: 100% 100%;
        }

        .icon-img-ym {
          background: url('@/assets/images/interact/icon-ym.png') no-repeat;
          background-size: 100% 100%;
        }
        .icon-img-qianru {
          background: url('@/assets/images/interact/icon-qianru.png') no-repeat;
          background-size: 100% 100%;
        }
        .icon-img-yangshi {
          background: url('@/assets/images/interact/icon-yangshi.png') no-repeat;
          background-size: 100% 100%;
        }
        img {
          width: 14px;
          height: 14px;
          margin-right: 5px;
        }

        .btn-groun-item:hover {
          .icon-img-copy {
            background: url('@/assets/images/interact/icon-copy2-hover.png') no-repeat;
            background-size: 100% 100%;
          }
          .icon-img-see {
            background: url('@/assets/images/interact/icon-see-hover.png') no-repeat;
            background-size: 100% 100%;
          }
          .icon-img-ym {
            background: url('@/assets/images/interact/icon-ym-hover.png') no-repeat;
            background-size: 100% 100%;
          }
          .icon-img-qianru {
          background: url('@/assets/images/interact/icon-qianru-hover.png') no-repeat;
          background-size: 100% 100%;
        }
        .icon-img-yangshi {
          background: url('@/assets/images/interact/icon-yangshi-hover.png') no-repeat;
          background-size: 100% 100%;
        }
        }

        .el-button {
          font-family: AlibabaPuHuiTi_2_55_Regular;
          font-size: 13px;
          color: #9d9da2;
          line-height: 18px;
          margin-right: 16px;
        }
        .el-button:hover {
          color: #2c2c36 !important;
        }
      }
    }
  }
}
</style>
