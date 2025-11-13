<template>
  <div class="mobile-preview" id="mobilePreview" ref="mobileRef">
    <div
      class="thumbnail-list"
      id="thumbnailList"
      ref="thumbnailList"
    >
      <div
        class="thumbnail-item"
        v-for="(slide, index) in slides"
        :key="slide.id"
      >
        <ThumbnailSlide
          :slide="slide"
          :size="screenWidth - 20"
          :visible="index < slidesLoadLimit"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  useSlidesStore,
} from "@/store";
const props = defineProps({
  inputMsg: String,
  ossSlides:Object
});
import { isPC } from "../../utils/common";
import { onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import useLoadSlides from "@/hooks/useLoadSlides";
import ThumbnailSlide from "@/views/components/ThumbnailSlide/index.vue";
import { useRouter } from "vue-router";

const router = useRouter();
const { slides } = storeToRefs(useSlidesStore());
console.log(slides,'这是拿到的数据')
const { slidesLoadLimit } = useLoadSlides();
const mobileRef = ref();
const screenWidth = ref(0);
// 启动定时滚动
const thumbnailList = (ref < HTMLElement) | (null > null);

const toPage = () => {
  router.push("/pdfdome");
};
onMounted(async () => {
  if (!mobileRef.value) return;

  screenWidth.value = mobileRef.value.clientWidth;
  // 实现加载效果
  function setOpacityToZero(element) {
    // 检查元素是否有效
    if (!element) return;
    if (
      element.nodeName.toLowerCase() === "g" ||
      element.nodeName.toLowerCase() === "path"
    ) {
      return;
    }
    // 设置当前元素的透明度为0
    element.style.opacity = "0";

    // 递归地为所有子元素设置透明度
    const children = element.children;
    for (let i = 0; i < children.length; i++) {
      setOpacityToZero(element.children[i]);
    }
  }

  // 使用示例
  // 设置其所有子元素的透明度
  const myElement = document.getElementById("thumbnailList") || null;
  if (myElement) {
    setOpacityToZero(myElement);
  }

  setTimeout(() => {
    // 最外层

    function addClassToChildrenWithDelay(parentElement, className, delay) {
      // 将子元素转换为数组，以便可以使用forEach方法
      const children = Array.from(parentElement.children);
      // 为每个子元素设置延迟添加类
      children.forEach((child, index) => {
        // 计算当前子元素的延迟时间，每2秒添加一个子元素
        const childDelay = index * delay;

        // 设置延迟后执行添加类的函数
        setTimeout(() => {
          function addClassWithDelay(element, className, delay) {
            if (
              element.nodeName.toLowerCase() === "g" ||
              element.nodeName.toLowerCase() === "path"
            ) {
              return;
            }
            // 给当前元素添加类
            element.classList.add(className);

            // 延迟递归调用所有子元素
            setTimeout(() => {
              Array.from(element.children).forEach((child) => {
                addClassWithDelay(child, className, delay);
              });
            }, delay);
          }

          // 使用方法
          // 假设你有一个id为'root'的元素，你想要给其所有后代元素添加'new-class'类，并且每个元素之间有100ms的延迟
          const rootElement = child;

          addClassWithDelay(rootElement, "new-class", 200);
          // 滚动显示加载动画

          const elements = document.querySelector(".thumbnail-item");
          if (thumbnailList.value && index > 0) {
            thumbnailList.value.scrollTop =
              thumbnailList.value.scrollTop + elements.offsetHeight;
          }
        }, childDelay);
      });
    }

    // 使用方法
    const rootElements = document.getElementById("thumbnailList");
    rootElements.style.opacity = "1";

    addClassToChildrenWithDelay(rootElements, "new-clas11s", 3000);
  }, 5000);
});
</script>

<style lang="scss">
.slideshow .slide {
  position: absolute;
  width: 100%;
  opacity: 0;
  transition: opacity 1s ease-in-out;
}

.slideshow .slide .content {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.5s ease-in-out, transform 0.5s ease-in-out;
}

/* 初始时只显示第一个幻灯片的内容 */
.new-class {
  opacity: 1 !important;
  transform: translateY(0);
  border: 1px dashed #a8b0bc;
  animation-name: borderFadeOut;
  animation-duration: 0.2s;
  animation-iteration-count: 1;
  animation-fill-mode: forwards;
  white-space: pre-wrap; /* 保持空白符和换行符，允许在空白符处换行 */
  word-wrap: break-word; /* 允许在单词内换行 */
  overflow-wrap: break-word; /* 允许在单词内换行 */
  margin: 0; /* 去掉p标签的默认外边距 */
  font-family: "Microsoft Yahei"; /* 设置字体 */
  color: #333; /* 设置字体颜色 */
  height: auto; /* 让高度自适应内容 */
  line-height: 1.5; /* 设置合适的行高，防止文字被截断 */
}
@keyframes borderFadeOut {
  from {
    /* 动画开始时，边框宽度正常 */
    border-width: initial;
  }
  to {
    /* 动画结束时，边框宽度变为0 */
    border-width: 0;
  }
}
</style>

<style lang="scss" scoped>
.mobile-preview {
  height: 100%;
  background-color: #f9f9f9;
}
.thumbnail-list {
  height: calc(100% - 50px);
  padding: 10px;
  overflow-y: scroll;
}
.thumbnail-item {
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 0 15px 0 rgba(0, 0, 0, 0.1);

  & + .thumbnail-item {
    margin-top: 10px;
  }
}
.menu {
  height: 50px;
  position: relative;
  box-shadow: 0 -2px 4px 0 rgba($color: #333, $alpha: 0.05);
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;

  .menu-item {
    width: 50%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 13px;

    .icon {
      margin-right: 8px;
      font-size: 18px;
    }
  }
}
</style>
