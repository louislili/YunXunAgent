<template>
  <div class="slide-design-panel">
    <div class="aifill">
      <div class="label">AI智能填充</div>
      <div>
        <img class="fill-img" src="/images/home/fill.png" alt="" />
        <el-switch v-model="aiFill" @change="handleSwitchChange($event)" />
      </div>
    </div>
    <div class="fill-tip">
      <el-input
        placeholder="这是这份研报的目录，请根据当前研报的主题直接填写出提示此内容这是这份研报的目录，请根据当前研报的主题直接填写出…"
        show-word-limit
        v-model="aiFillVal"
        style="height: 200px;"
        type="textarea"
        @input="(event)=>{handleAiFillValChange(event)}"
      />
    </div>
    <div class="aifill">
      <div class="label">AI调用数据库</div>
      <div>
        <img class="fill-img" rc="/images/home/fill.png" alt="" />
        <el-switch v-model="mysqlFill" />
      </div>
    </div>
    <el-select
      v-model="aisql"
      multiple
      placeholder="您可选择相应的数据库"
      class="aisql"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </div>

  <Modal
    v-model:visible="themeStylesExtractVisible"
    :width="320"
    @closed="themeStylesExtractVisible = false"
  >
    <ThemeStylesExtract @close="themeStylesExtractVisible = false" />
  </Modal>
</template>

<script  setup>
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";

import { useSlidesStore, usePptaiStore } from "@/store";


import ThemeStylesExtract from "./ThemeStylesExtract.vue";

import Modal from "@/components/Modal.vue";
function debounce(func, delay) {
  let debounceTimer;
  return function() {
    const context = this;
    const args = arguments;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => func.apply(context, args), delay);
  };
}

const slidesStore = useSlidesStore();
const { currentSlide } = storeToRefs(slidesStore);

const themeStylesExtractVisible = ref(false);
const mysqlFill = ref(false);
const pptStore = usePptaiStore();
const { aiFill, aiFillVal } = storeToRefs(pptStore);
const { editData } = storeToRefs(slidesStore);

const aisql = ref("");

const background = computed(() => {
  if (!currentSlide.value.background) {
    return {
      type: "solid",
      value: "#fff",
    }
  }
  return currentSlide.value.background;
});
const options = ref([
  {
    value: "Option1",
    label: "库存数据库",
  },
  {
    value: "Option2",
    label: "舆情知识库每日更新",
  },
  {
    value: "Option3",
    label: "风险数据库",
  },
  {
    value: "Option4",
    label: "知识库",
  },
  {
    value: "Option5",
    label: "数据库",
  },
]);
const upslide = () => {
  if (aiFillVal && aiFill) {
    // console.log("触发更新了", aiFillVal, aiFill);

    slidesStore.setSlidesAi({ ai: aiFillVal.value });
    console.log(editData.value,'===-=-a-aaa')
    slidesStore.updateElement(editData.value);

  }
};
// 现在使用防抖函数包装upslide调用
const debouncedUpslide = debounce(upslide, 800); // 300毫秒是延迟时间
const handleAiFillValChange = (event) => {
  const newValue = event;
  // 更新 Pinia store 中的状态
  pptStore.setAiFillVal(newValue);
  debouncedUpslide()
};

// 在 setup 中
const handleSwitchChange = (value) => {
  if (!value) {
    pptStore.setAiFillVal("");
  }
  pptStore.setAiFill(value);
  debouncedUpslide()
};

// 设置画布尺寸（宽高比例）
const updateViewportRatio = (value) => {
  slidesStore.setViewportRatio(value);
};
</script>

<style lang="scss" scoped>
.slide-design-panel {
  user-select: none;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;

  .more {
    cursor: pointer;

    .text {
      font-size: 12px;
      margin-right: 3px;
    }
  }
}
.background-image-wrapper {
  margin-bottom: 10px;
}
.background-image {
  height: 0;
  padding-bottom: 56.25%;
  border: 1px dashed $borderColor;
  border-radius: $borderRadius;
  position: relative;
  transition: all $transitionDelay;

  &:hover {
    border-color: $themeColor;
    color: $themeColor;
  }

  .content {
    @include absolute-0();

    display: flex;
    justify-content: center;
    align-items: center;
    background-position: center;
    background-size: contain;
    background-repeat: no-repeat;
    cursor: pointer;
  }
}

.theme-list {
  @include flex-grid-layout();
}
.theme-item {
  @include flex-grid-layout-children(2, 48%);

  padding-bottom: 30%;
  border-radius: $borderRadius;
  position: relative;
  cursor: pointer;

  .theme-item-content {
    @include absolute-0();

    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 8px;
    border: 1px solid $borderColor;
    border-radius: $borderRadius;
  }

  .text {
    font-size: 16px;
  }
  .colors {
    display: flex;
  }
  .color-block {
    margin-top: 8px;
    width: 12px;
    height: 12px;
    margin-right: 2px;
  }

  &:hover .btns {
    opacity: 1;
  }

  .btns {
    @include absolute-0();

    flex-direction: column;
    justify-content: center;
    align-items: center;
    display: flex;
    background-color: rgba($color: #000, $alpha: 0.25);
    opacity: 0;
    transition: opacity $transitionDelay;
  }
}
.aifill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .fill-img {
    margin-right: 16px;
    width: 24px;
  }
}
.fill-tip {
  margin: 20px 0 40px 0;
  textarea{
    height: 100%;
  }
}
</style>
<style lang="less">
.fill-tip {
  margin: 20px 0 40px 0;

    textarea{
    height: 100%;
  }
}
.aisql {
  margin-bottom: 30px;
}
</style>
