<template>
  <div class="ai-config">
    <div class="header">
      <div class="header-left">
        <el-button @click="$router.go(-1)" type="text">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <span class="title">AI智能体设定</span>
      </div>
      <div class="header-right" style="margin-left: auto">
        <el-button type="primary" @click="switchAgent">切换智能体</el-button>
        <el-button type="danger" @click="unpublishAgent">下架智能体</el-button>
      </div>
    </div>

    <div class="content">
      <div class="left-panel">
        <div class="panel-title">AI调试</div>
        <div class="panel-content" style="position: relative; top: -30px;">
          <div class="ai-debug-container">
            <div class="center-icon">
              <el-icon class="ai-avatar"><Avatar id="icon-ai" /></el-icon>
              <div style="display: flex; align-items: center; padding-left: 20px; top: 10px; position: relative;">
                <span>AI助手</span>
                <el-button type="primary" plain size="small" @click="editName" style="margin-left: 5px; padding: 5px 8px; margin-top: 6px;">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </div>
            </div>
            <div class="circle-icons">
              <div class="circle-item item1" @click="selectScene('monitor'); iconColor1 = '#9f30e9';" :style="{ color: iconColor1 }">
                <el-icon :class="{ active: currentScene === 'monitor' }" style="color: #9f30e9;"><Document id="icon-1" /></el-icon>
                <span>知识管理</span>
              </div>
              <div class="circle-item item2" @click="selectScene('settings'); iconColor2 = '#9f30e9';" :style="{ color: iconColor2 }">
                <el-icon :class="{ active: currentScene === 'settings' }" style="color: #9f30e9;"><User /></el-icon>
                <span>角色设计</span>
              </div>
              <div class="circle-item item3" @click="selectScene('dataAnalysis'); iconColor3 = '#9f30e9';" :style="{ color: iconColor3 }">
                <el-icon :class="{ active: currentScene === 'dataAnalysis' }" style="color: #9f30e9;"><DataAnalysis /></el-icon>
                <span>数据分析</span>
              </div>
              <div class="circle-item item4" @click="selectScene('apiTest'); iconColor4 = '#9f30e9';" :style="{ color: iconColor4 }">
                <el-icon :class="{ active: currentScene === 'apiTest' }" style="color: #9f30e9;"><Setting /></el-icon>
                <span>模型调参</span>
              </div>
            </div>
            <div class="action-buttons" style="display: flex; justify-content: center; align-items: center; gap: 15px; padding-top: 2px; padding-bottom: 180px; border-radius: 5px;">
              <el-button type="primary" size="large" @click="startConversation" style="border: none; background-color: #409EFF; color: white; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); width: 130px; height: 45px; font-size: 16px;">和Ta对话</el-button>
              <el-button size="large" @click="viewChatHistory" style="border: 1px solid #409EFF; color: #409EFF; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); width: 130px; height: 45px; font-size: 16px;">对话记录</el-button>
              <el-button size="large" @click="deploy" style="border: 1px solid #e6a23c; color: #e6a23c; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1); width: 130px; height: 45px; font-size: 16px;">一键部署</el-button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-panel">
        <div class="panel-title">{{ currentScene === 'monitor' ? '知识管理' : currentScene === 'settings' ? '角色设计' : currentScene === 'dataAnalysis' ? '数据分析' : '模型调参' }}</div>
        <div class="panel-content" v-if="currentScene === 'monitor'">
          <p>知识管理模型内容...</p>
          <el-input placeholder="请输入知识参数" style="margin-bottom: 10px;"></el-input>
          <el-button type="primary" @click="saveMonitorSettings">保存</el-button>
          <el-button @click="cancelMonitorSettings">取消</el-button>
        </div>
        <div class="panel-content" v-if="currentScene === 'settings'">
          <p class="section-title">角色设计内容</p>
          <div class="input-section">
            <label class="input-label">角色设定</label>
            <el-input 
              type="textarea" 
              placeholder="请输入角色设定，描述AI助手的主要特征和行为准则" 
              rows="3"
              resize="both"
              style="margin-bottom: 20px;"
              v-model="roleSetting"  
            ></el-input>
          </div>
          <div class="input-section">
            <label class="input-label">角色简介</label>
            <el-input 
              type="textarea" 
              placeholder="请输入角色简介，简要描述AI助手的背景和专长" 
              rows="3"
              resize="both"
              style="margin-bottom: 20px;"
              v-model="roleIntroduction" 
            ></el-input>
          </div>
          <div class="input-section">
            <label class="input-label">欢迎语</label>
            <el-input 
              type="textarea" 
              placeholder="请输入AI助手的开场白，设置与用户初次对话的问候语" 
              rows="3"
              resize="both"
              style="margin-bottom: 20px;"
              v-model="welcomeMessage"  
            ></el-input>
          </div>
          <div class="button-group">
            <el-button type="primary" @click="saveSettings" size="large">保存</el-button>
            <el-button @click="cancelSettings" size="large">取消</el-button>
          </div>
        </div>
        <div class="panel-content" v-if="currentScene === 'dataAnalysis'">
          <p>调参数据分析内容...</p>
          <el-input placeholder="请输入分析参数" style="margin-bottom: 10px;"></el-input>
          <el-button type="primary" @click="saveDataAnalysis">保存</el-button>
          <el-button @click="cancelDataAnalysis">取消</el-button>
        </div>
        <div class="panel-content" v-if="currentScene === 'apiTest'">
          <p>接口测试内容...</p>
          <el-input placeholder="请输入接口地址" style="margin-bottom: 10px;"></el-input>
          <el-input type="textarea" placeholder="请输入请求参数" style="margin-bottom: 10px;"></el-input>
          <el-button type="primary" @click="saveApiTest">保存</el-button>
          <el-button @click="cancelApiTest">取消</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { ArrowLeft, Avatar, Monitor, Setting, DataAnalysis, Connection } from '@element-plus/icons-vue'

import { onMounted } from 'vue'

onMounted(() => {
  
})

// 点击空白处取消选中状态
document.addEventListener('click', function(event) {
  const circleItems = document.querySelectorAll('.circle-item .el-icon');
  if (!event.target.closest('.circle-icons')) {
    circleItems.forEach(item => {
      item.classList.remove('active');
    });
  }
});

const currentScene = ref(''); // 当前场景
const iconColor1 = ref('#409EFF');
const iconColor2 = ref('#409EFF');
const iconColor3 = ref('#409EFF');
const iconColor4 = ref('#409EFF');

const selectScene = (scene) => {
  currentScene.value = scene; // 设置当前场景
}

const editName = () => {
  // 编辑名称的逻辑
}

const startConversation = () => {
  // 开始对话的逻辑
}

const viewChatHistory = () => {
  // 查看对话记录的逻辑
}

const deploy = () => {
  // 一键部署的逻辑
}

const saveMonitorSettings = () => {
  // 保存监控设置的逻辑
}

const cancelMonitorSettings = () => {
  // 取消监控设置的逻辑
}

const saveSettings = () => {
  // 保存参数配置的逻辑
}

const cancelSettings = () => {
  // 取消参数配置的逻辑
}

const saveDataAnalysis = () => {
  // 保存数据分析的逻辑
}

const cancelDataAnalysis = () => {
  // 取消数据分析的逻辑
}

const saveApiTest = () => {
  // 保存接口测试的逻辑
}

const cancelApiTest = () => {
  // 取消接口测试的逻辑
}

</script>
<style lang="scss" scoped>
.ai-config {
  padding: 20px;
  background: #fff;
  min-height: 100vh;

  .header {
    display: flex;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      display: flex;
      align-items: center;
      
      .title {
        font-size: 20px;
        font-weight: bold;
        margin-left: 20px;
      }
    }
  }

  .content {
    display: flex;
    gap: 20px;
    height: calc(100vh - 100px);

    .left-panel,
    .right-panel {
      flex: 1;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      display: flex;
      flex-direction: column;
      
      .panel-title {
        padding: 15px;
        font-size: 16px;
        font-weight: bold;
        border-bottom: 1px solid #e4e7ed;
      }

      .panel-content {
        padding: 20px;
        height: calc(100% + 20px);
     
        .ai-debug-container {
          height: 100%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;

          .center-icon {
            display: flex;
            flex-direction: column;
            align-items: center;
            z-index: 2;
            padding-top: 20px;
            .ai-avatar {
              font-size: 100px;
              color: #409EFF;
              background: #ecf5ff;
              border-radius: 50%;
              padding: 30px;
              width: 160px;
              height: 160px;
              border: 1px solid #b15dea;
              animation: pulse 0.5s ease forwards; // 说他就不是说你吗，你怎么不变呢
            }

            span {
              margin-top: 5px;
              font-size: 20px;
              font-weight: bold;
            }
          }

          .action-buttons {
            position: absolute;
            bottom: -180px;
            display: flex;
            gap: 15px;

            .el-button {
              padding: 15px 15px;
              font-size: 16px;
            }
          }

          .circle-icons {
            position: absolute;
            width: 500px;
            height: 500px;

            .circle-item {
              position: absolute;
              display: flex;
              flex-direction: column;
              align-items: center;
              transition: all 0.3s ease;
              cursor: pointer;
              
              .el-icon {
                font-size: 45px;
                color: #409EFF;
                background: linear-gradient(135deg, #ecf5ff 0%, #f5edff 100%);
                border-radius: 50%;
                padding: 2px;
                width: 100px;
                height: 100px;
                border: 1px solid transparent;
                transition: all 0.3s ease;

                &.active {
                  color: #9f30e9;
                  background: linear-gradient(135deg, #edd2ff 0%, #f0e6ff 100%);
                  border-color: #9f30e9;
                  transform: scale(1.1);
                  border: 2px solid #9f30e9;
                }

                &:hover {
                  transform: scale(1.1);
                  border: 2px solid #9f30e9;
                }
              }

              span {
                margin-top: 12px;
                font-size: 16px;
                font-weight: 500;
                color: #9f30e9;
              }
            }

            .item1 { /* 东北 */
              top: 5%;
              right: 5%;
              animation: expand 0.7s ease forwards;
              animation-delay: 0.3s; // 延迟开始
              z-index: 5; // 添加z-index
            } 

            .item2 { /* 西北 */
              top: 5%;
              left: 5%;
              animation: expand 0.8s ease forwards;
              animation-delay: 0.5s; // 延迟开始
              z-index: 5; // 添加z-index
            }

            .item3 { /* 东南 */
              bottom: 5%;
              right: 5%;
              animation: expand 0.9s ease forwards;
              animation-delay: 0.6s; // 延迟开始
              z-index: 5; // 添加z-index
            }

            .item4 { /* 西南 */
              bottom: 5%;
              left: 5%;
              animation: expand 1s ease forwards;
              animation-delay: 0.7s; // 延迟开始
              z-index: 5; // 添加z-index
            }

            @keyframes expand {
              0% {
                transform: scale(0) rotateY(0deg);
                opacity: 0;
              }
              100% {
                transform: scale(1) rotateY(5deg);
                opacity: 1;
              }
            }
          }
        }
      }
    }
  }
  
  @keyframes pulse { // 中间大圆图标的动效
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
    100% {
      transform: scale(1);
    }
  }
}
</style>
<style scoped>
            .section-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 20px;
              color: #333;
            }
            .input-section {
              margin-bottom: 15px;
            }
            .input-label {
              display: block;
              margin-bottom: 8px;
              font-size: 16px;
              color: #606266;
            }
            .button-group {
              margin-top: 30px;
              display: flex;
              gap: 15px;
            }
            :deep(.el-textarea__inner) {
              min-height: 80px !important;
              font-size: 14px;
              padding: 12px;
              border-radius: 4px;
            }
          </style>