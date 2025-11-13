import { defineStore, storeToRefs } from 'pinia'
import tinycolor from 'tinycolor2'
import { omit } from 'lodash'
import type { Slide, SlideTheme, PPTElement, PPTAnimation } from '@/types/slides'
import { slides } from '@/mocks/slides'
import { newSlides } from '@/mocks/newSlides'


import { theme } from '@/mocks/theme'
import { layouts } from '@/mocks/layout'
import request from "@/utils/request";
import { ElMessage } from "element-plus";
import { useRouter, useRoute } from "vue-router";
let timeoutId: any;
interface RemoveElementPropData {
  id: string
  propName: string | string[]
}
let temporaryLink: any = '';
let temporaryId:any = '';
interface UpdateElementData {
  id: string | string[]
  props: Partial<PPTElement>
  slideId?: string
}

interface FormatedAnimation {
  animations: PPTAnimation[]
  autoNext: boolean
}
let fileUuid = sessionStorage.getItem('fileUuid') || '';


export interface SlidesState {
  title: string
  theme: SlideTheme
  slides: Slide[]
  slideIndex: number
  viewportRatio: number,
  editId?: any,
  elIdList?: any,
  editData?: any
}

export const useSlidesStore = defineStore('slides', {
  state: (): SlidesState => ({
    title: '未命名演示文稿', // 幻灯片标题
    theme: theme, // 主题样式
    slides: newSlides, // 幻灯片页面数据
    slideIndex: 0, // 当前页面索引
    viewportRatio: 0.5625, // 可视区域比例，默认16:9
    editId: '',
    elIdList: '',
    editData: ''
  }),

  getters: {
    currentSlide(state) {
      return state.slides[state.slideIndex]
    },

    currentSlideAnimations(state) {
      const currentSlide = state.slides[state.slideIndex]
      if (!currentSlide?.animations) return []

      const els = currentSlide.elements
      const elIds = els.map(el => el.id)
      return currentSlide.animations.filter(animation => elIds.includes(animation.elId))
    },

    // 格式化的当前页动画
    // 将触发条件为“与上一动画同时”的项目向上合并到序列中的同一位置
    // 为触发条件为“上一动画之后”项目的上一项添加自动向下执行标记
    formatedAnimations(state) {
      const currentSlide = state.slides[state.slideIndex]
      if (!currentSlide?.animations) return []

      const els = currentSlide.elements
      const elIds = els.map(el => el.id)
      const animations = currentSlide.animations.filter(animation => elIds.includes(animation.elId))

      const formatedAnimations: FormatedAnimation[] = []
      for (const animation of animations) {
        if (animation.trigger === 'click' || !formatedAnimations.length) {
          formatedAnimations.push({ animations: [animation], autoNext: false })
        }
        else if (animation.trigger === 'meantime') {
          const last = formatedAnimations[formatedAnimations.length - 1]
          last.animations = last.animations.filter(item => item.elId !== animation.elId)
          last.animations.push(animation)
          formatedAnimations[formatedAnimations.length - 1] = last
        }
        else if (animation.trigger === 'auto') {
          const last = formatedAnimations[formatedAnimations.length - 1]
          last.autoNext = true
          formatedAnimations[formatedAnimations.length - 1] = last
          formatedAnimations.push({ animations: [animation], autoNext: false })
        }
      }
      return formatedAnimations
    },

    layouts(state) {
      const {
        themeColor,
        fontColor,
        fontName,
        backgroundColor,
      } = state.theme

      const subColor = tinycolor(fontColor).isDark() ? 'rgba(230, 230, 230, 0.5)' : 'rgba(180, 180, 180, 0.5)'

      const layoutsString = JSON.stringify(layouts)
        .replace(/{{themeColor}}/g, themeColor)
        .replace(/{{fontColor}}/g, fontColor)
        .replace(/{{fontName}}/g, fontName)
        .replace(/{{backgroundColor}}/g, backgroundColor)
        .replace(/{{subColor}}/g, subColor)

      return JSON.parse(layoutsString)
    },
  },

  actions: {
    setTitle(title: string) {
      if (!title) this.title = '未命名演示文稿'
      else this.title = title
    },

    setTheme(themeProps: Partial<SlideTheme>) {
      this.theme = { ...this.theme, ...themeProps }
    },

    setViewportRatio(viewportRatio: number) {
      this.viewportRatio = viewportRatio
    },

    setSlides(slides: Slide[]) {
      this.slides = slides
    },
    setElIdList(data:any) {
      this.elIdList = data
    },
    setSlidesAi(data: object) {

      const slide = this.slides[this.slideIndex];

      const elIdList = this.elIdList;
      const elements = slide.elements.map(el => {
        if(elIdList.includes(el.id)){
        }
        return elIdList.includes(el.id) ? { ...el, ...data } : el
      })
      this.slides[this.slideIndex].elements = (elements as PPTElement[])

    },
    setEditData(data: object) {
      this.editData = data
    },
    addSlide(slide: Slide | Slide[]) {
      const slides = Array.isArray(slide) ? slide : [slide]
      const addIndex = this.slideIndex + 1
      this.slides.splice(addIndex, 0, ...slides)
      this.slideIndex = addIndex
    },

    updateSlide(props: Partial<Slide>) {
      const slideIndex = this.slideIndex
      this.slides[slideIndex] = { ...this.slides[slideIndex], ...props }
    },

    deleteSlide(slideId: string | string[]) {
      const slidesId = Array.isArray(slideId) ? slideId : [slideId]

      const deleteSlidesIndex = []
      for (let i = 0; i < slidesId.length; i++) {
        const index = this.slides.findIndex(item => item.id === slidesId[i])
        deleteSlidesIndex.push(index)
      }
      let newIndex = Math.min(...deleteSlidesIndex)

      const maxIndex = this.slides.length - slidesId.length - 1
      if (newIndex > maxIndex) newIndex = maxIndex

      this.slideIndex = newIndex
      this.slides = this.slides.filter(item => !slidesId.includes(item.id))
    },

    updateSlideIndex(index: number) {
      this.slideIndex = index
    },

    addElement(element: PPTElement | PPTElement[]) {
      const elements = Array.isArray(element) ? element : [element]
      const currentSlideEls = this.slides[this.slideIndex].elements
      const newEls = [...currentSlideEls, ...elements]
      this.slides[this.slideIndex].elements = newEls
    },

    deleteElement(elementId: string | string[]) {
      const elementIdList = Array.isArray(elementId) ? elementId : [elementId]
      const currentSlideEls = this.slides[this.slideIndex].elements
      const newEls = currentSlideEls.filter(item => !elementIdList.includes(item.id))
      this.slides[this.slideIndex].elements = newEls
    },

    updateElement(data: any) {
      const { id, props, slideId } = data
      const elIdList = typeof id === 'string' ? [id] : id
      this.elIdList = elIdList;
      const slideIndex = slideId ? this.slides[0].elements.findIndex(item => item.id === slideId) : this.slideIndex
      const slide = this.slides[slideIndex]
      let el;
      const elements = slide.elements.map(el => {
          // console.log(el.id,'你看el.id------------aaaael',elIdList[0])
        if (elIdList.includes(el.id)) {
          this.editId = el.id
          el= { ...el, ...props }
        } else{
           el
        }
     
        return el
      })

      this.slides[slideIndex].elements = (elements as PPTElement[])


      const slidesStore = useSlidesStore()
      const { slides } = storeToRefs(slidesStore)
      // 更新pdf
      if (timeoutId) return;
      timeoutId = setTimeout(() => {

        const dataInfo: any = JSON.parse(JSON.stringify(slides))

        const url = new URL(window.location.href);
        // 获取查询参数 'a' 的值
        const id = url.searchParams.get('id') || temporaryId;
        const filePath = url.searchParams.get('url') || temporaryLink;

        const jsonString = JSON.stringify(slides);
        // 将 JSON 字符串转换为 Blob 对象
        const blob = new Blob([jsonString], { type: "application/json" });

        // 创建 File 对象
        const file = new File([blob], "data.json", {
          type: "application/json",
        });
        // 发送文件到后端
        const formData = new FormData();
        formData.append("file", file);
        if (filePath) {
          formData.append("fileUuid", filePath);
        }

        request
          .post("/api/file/upload", formData)
          .then((response: any) => {
            console.log(response, 'response')
            // 假设 response.data 包含从服务器返回的 token
            // ElMessage.success("自动保存");

            if (filePath) {


              request
                .put("/system/report", {
                  filePath: filePath,
                  id,
                  name: dataInfo['_object']['title'] || '未命名'
                })
                .then((res: any) => {
                })
                .catch((error) => {
                  console.log(error, 'error')

                });
              return
            }
            temporaryLink = response.fileUrl;
            sessionStorage.setItem('fileUuid', fileUuid);

            request
              .post("/system/report", {
                image: 'data:image/png;base64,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',
                status: '2',
                filePath: response.fileUrl,
                name: dataInfo['_object']['title'] || '未命名'
              })
              .then((res: any) => {
                temporaryId= res.data.id
              })
              .catch((error) => {
                console.log(error, 'error')

              });
          })
          .catch((error) => {
            console.log(error, 'error')

          });
        clearTimeout(timeoutId);
        timeoutId = null;
      }, 1000);

    },

    removeElementProps(data: RemoveElementPropData) {
      const { id, propName } = data
      const propsNames = typeof propName === 'string' ? [propName] : propName

      const slideIndex = this.slideIndex
      const slide = this.slides[slideIndex]
      const elements = slide.elements.map(el => {
        return el.id === id ? omit(el, propsNames) : el
      })
      this.slides[slideIndex].elements = (elements as PPTElement[])
    },
  },
})