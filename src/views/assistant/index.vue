<template>
  <div class="config-assistant">
    <!-- <div class="chat-header">
      <div class="page-back" @click="toBack">
        <el-icon><ArrowLeft /></el-icon>返回
      </div>
    </div> -->
    <div class="">
      <el-card class="config-card">
        <div class="config-header"></div>
        <el-form
          ref="assistantForm"
          :model="assistant"
          :rules="rules"
          label-width="120px"
          label-position="top"
        >
          <el-form-item label="助手名称" prop="name">
            <el-input
              v-model="assistant.name"
              placeholder="一句话介绍新的行业智见助手"
            />
          </el-form-item>
          <el-form-item label="简介" prop="description">
            <el-input
              type="textarea"
              v-model="assistant.description"
              placeholder="请输入一句话介绍"
            />
          </el-form-item>
          <el-form-item label="配置Prompt提示词" prop="prompt">
            <el-input
              type="textarea"
              v-model="assistant.prompt"
              placeholder="请详细描述你的工具设定，例如: 工具特点，说明ta的能力、希望ta完成的工作或目标，ta的作用工具身份，描述ta的角色、和用户交互形式，需要规避的异常行为工具行为，指定ta的行为特点、性格或个性化回复用户的方式"
            />
          </el-form-item>
          <el-form-item label="开场白">
            <el-input
              v-model="assistant.intro"
              placeholder="以小助手的身份，跟你的用户打个招呼吧，如：你好"
            />
          </el-form-item>
          <!-- <el-form-item label="推荐问题">
            <el-input
              class="recommended-questions"
              v-model="assistant.relatedQ"
              placeholder="请输入问题"
            />
            <el-input
              class="recommended-questions"
              v-model="assistant.relatedQ1"
              placeholder="请输入问题"
            />
            <el-input v-model="assistant.relatedQ2" placeholder="请输入问题" />
          </el-form-item> -->
          <el-form-item label="配置知识库">
            <el-select
              v-model="assistant.warehouse"
              placeholder="请选择知识库"
              size="large"
            >
              <el-option
                v-for="item in []"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="配置数据库">
            <el-select
              v-model="assistant.mysql"
              placeholder="请选择数据库"
              size="large"
            >
              <el-option
                v-for="item in []"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="creat-btn" @click="submitConfig"
              >创建助手</el-button
            >
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import request from "@/utils/request";
import { ElMessage } from "element-plus";
interface AssistantFormType {
  validate: () => Promise<boolean>;
}
const assistantForm = ref<AssistantFormType | null>(null);

const assistant = ref({
  name: "",
  description: "",
  prompt: "",
  intro: "",
  // relatedQ: "",
  // relatedQ1: "",
  // relatedQ2: "",
  warehouse: "",
  mysql: "",
});
const rules = ref({
  name: [
    {
      required: true,
      message: "请输入助手名称",
      trigger: "change",
    },
  ],
  description: [
    {
      required: true,
      message: "请输入简介",
      trigger: "change",
    },
  ],
  prompt: [
    {
      required: true,
      message: "请输入配置Prompt提示词",
      trigger: "change",
    },
  ],
});
const goBack = () => {
  // 实现返回逻辑，可能需要使用Vue Router
  console.log("返回上一步");
};

const submitConfig = async () => {
  // 实现提交逻辑
  console.log("提交配置:", assistant.value);

  if (assistantForm.value) {
    // 触发表单验证
    const isFormValid = await assistantForm.value.validate();
    if (!isFormValid) {
      ElMessage.error("表单验证失败，请检查输入");
      return;
    }
    const response: any = await request.post("/system/ai_assistant", {
      ...assistant.value,
      userId: "0",
      // relatedQ:[assistant.value.relatedQ, assistant.value.relatedQ1, assistant.value.relatedQ2]
    });
    if (response.code !== 200) {
    } else {
      ElMessage.success("创建成功");
    }
  }
};
</script>

<style scoped lang="less">
.chat-header {
  width: 100%;
  height: 64px;
  border-radius: 0px 0px 0px 0px;
  padding: 24px;
  font-weight: 400;
  line-height: 30px;
  font-size: 20px;
  color: #272b33;
  display: flex;
  align-items: center;

  .page-back {
    width: 70px;
    margin: 0 16px;
    font-weight: 400;
    font-size: 18px;
    cursor: pointer;
    color: #021f51;
  }
}
.config-assistant {
  height: calc(100vh - 60px);
  background: #fff;
  border-radius: 8px 8px 8px 8px;
  overflow: hidden;
  margin: 24px;
  .el-card.is-always-shadow {
    box-shadow: none;
    border: 0;
  }
  .recommended-questions {
    margin-bottom: 16px;
  }
  .creat-btn {
    width: 220px;
    margin: 0 auto;
  }
}
.config-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.config-card {
  width: 752px;
  margin: 40px auto;
}
</style>
