<template>
  <div class="penandink">
    <div class="penandink-content">
      <div class="penandink-content-left">
        <div class="penandink-content-left-tit">历史对话</div>
        <!-- <el-input class="chat-search-input" placeholder="输入历史对话关键词" :suffix-icon="Search"></el-input> -->

        <chatHistory
          :dialogueList="dialogueList"
          :chatListId2="chatListId2"
          :getHistory="getHistory"
          :hasMore="hasMore"
        />
      </div>
      <div class="penandink-content-right">
        <div class="chat-content-right-box">
          <div class="pen" v-if="dataFromParent.length === 0">
            <img src="/images/Glass/zh.png" alt="" />
            <!-- <el-row :gutter="20">
              <el-col :span="8">
                <div class="sub small">
                  <img
                    class="icon"
                    src="data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2080%2056'%20class='design-iconfont'%3e%3cg%20fill='none'%20fill-rule='evenodd'%3e%3cg%20stroke='%231192A6'%20stroke-width='1.2'%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M11.3486373%209.84385607L1.64208306%200.29201272'%20transform='translate(1%202)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M75.6717025%2049.107483L63.3604611%2039.7678947'%20transform='translate(1%202)'/%3e%3cpath%20d='M76,16.4%20C76.4418278,16.4%2076.8418278,16.5790861%2077.1313708,16.8686292%20C77.4209139,17.1581722%2077.6,17.5581722%2077.6,18%20C77.6,18.4418278%2077.4209139,18.8418278%2077.1313708,19.1313708%20C76.8418278,19.4209139%2076.4418278,19.6%2076,19.6%20C75.5581722,19.6%2075.1581722,19.4209139%2074.8686292,19.1313708%20C74.5790861,18.8418278%2074.4,18.4418278%2074.4,18%20C74.4,17.5581722%2074.5790861,17.1581722%2074.8686292,16.8686292%20C75.1581722,16.5790861%2075.5581722,16.4%2076,16.4%20Z'%20transform='translate(1%202)'/%3e%3cpath%20d='M1,36.4%20C1.4418278,36.4%201.8418278,36.5790861%202.13137085,36.8686292%20C2.4209139,37.1581722%202.6,37.5581722%202.6,38%20C2.6,38.4418278%202.4209139,38.8418278%202.13137085,39.1313708%20C1.8418278,39.4209139%201.4418278,39.6%201,39.6%20C0.5581722,39.6%200.1581722,39.4209139%20-0.13137085,39.1313708%20C-0.4209139,38.8418278%20-0.6,38.4418278%20-0.6,38%20C-0.6,37.5581722%20-0.4209139,37.1581722%20-0.13137085,36.8686292%20C0.1581722,36.5790861%200.5581722,36.4%201,36.4%20Z'%20transform='translate(1%202)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M0.79776684%200L0.79776684%2036'%20transform='translate(1%202)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20transform='rotate(.964%20-41.88933517%2094.89527959)'%20d='M76.1438277%2019.4558989L76.7528163%2049.4970029'/%3e%3c/g%3e%3cg%20stroke='%23333'%20stroke-width='1.75'%3e%3cpath%20stroke-linecap='square'%20transform='matrix(-1%200%200%201%2026.161299%201.069255)'%20d='M0%2040.3056723L11.3067524%2051.6263327'/%3e%3cpath%20stroke-linecap='square'%20transform='matrix(-1%200%200%201%2042.161299%201.069255)'%20d='M8%2010.3056723L19.3067524%2021.6263327'/%3e%3cpath%20stroke-linecap='square'%20transform='matrix(-1%200%200%201%2086.747955%201.069255)'%20d='M29.586656%2032.3056723L42.3067524%2045.0414153'/%3e%3cpath%20stroke-linecap='square'%20transform='matrix(-1%200%200%201%2050.521347%201.069255)'%20d='M15.3600482%2046.3056723L20.3067524%2051.2584612'/%3e%3cpath%20stroke-linecap='square'%20transform='matrix(-1%200%200%201%2020.521347%201.069255)'%20d='M0.3600482%2031.3056723L5.30675235%2036.2584612'/%3e%3cpath%20d='M20.2548904,9.39699717%20C28.3003695,1.34919414%2042.2533069,0.540156542%2047.4605389,0.961544907%20C48.4182634,1.03685083%2049.2792263,1.44887572%2049.9256274,2.07978588%20C50.5722682,2.71092997%2051.0042919,3.56107943%2051.1035835,4.51325873%20C51.5370416,9.84176407%2050.7189261,23.7872313%2042.6795903,31.8288893%20L41.3357061,33.1731616%20L43.514687,43.8849183%20C43.7811329,45.2029285%2043.3735562,46.5544107%2042.4122841,47.5014833%20L40.0300811,49.8846633%20C39.2493867,50.6655832%2038.224524,51.0557603%2037.1997952,51.0557451%20C36.1750373,51.0557299%2035.1501438,50.6655025%2034.3694279,49.8845611%20L2.19135272,17.6971912%20C1.41055155,16.9161645%201.02045333,15.8908752%201.02045333,14.8657407%20C1.02045333,13.8406063%201.41055154,12.815317%202.19139019,12.0342528%20L4.57359326,9.65107278%20C5.52270111,8.70169078%206.88482357,8.29215604%208.2012301,8.56162603%20L18.9155026,10.7367719%20Z'%20transform='translate(14.854547%201.069255)'/%3e%3cpath%20d='M32.3092138,14.2488491%20C33.8784442,14.2488491%2035.4478866,14.8457837%2036.6425828,16.04048%20C37.8372791,17.2351763%2038.4342138,18.8046186%2038.4342138,20.373849%20C38.4342138,21.9430795%2037.8372791,23.5125219%2036.6425828,24.7072181%20C35.4478866,25.9019144%2033.8784443,26.498849%2032.3092138,26.498849%20C30.7399833,26.498849%2029.1705409,25.9019144%2027.9758447,24.7072182%20C26.7811484,23.5125219%2026.1842138,21.9430795%2026.1842138,20.3738491%20C26.1842138,18.8046186%2026.7811484,17.2351762%2027.9758447,16.04048%20C29.170541,14.8457837%2030.7399833,14.248849%2032.3092138,14.2488491%20Z'%20transform='translate(14.854547%201.069255)'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e"
                    alt=""
                  />
                  <div class="sub-title">便捷高效</div>
                  <div class="suggestion">
                    从灵感库中选择适合您创作场景的模型，填写少量必要信息，即可得到优质的文案。文创智能助手可以为了创作海量草稿，方便您筛选整合
                  </div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="sub small">
                  <img
                    class="icon"
                    src="data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2080%2057'%20class='design-iconfont'%3e%3cg%20fill='none'%20fill-rule='evenodd'%3e%3cg%20stroke='%231192A6'%20stroke-width='1.2'%3e%3cpath%20d='M75,52.1%20C75.4418278,52.1%2075.8418278,52.2790861%2076.1313708,52.5686292%20C76.4209139,52.8581722%2076.6,53.2581722%2076.6,53.7%20C76.6,54.1418278%2076.4209139,54.5418278%2076.1313708,54.8313708%20C75.8418278,55.1209139%2075.4418278,55.3%2075,55.3%20C74.5581722,55.3%2074.1581722,55.1209139%2073.8686292,54.8313708%20C73.5790861,54.5418278%2073.4,54.1418278%2073.4,53.7%20C73.4,53.2581722%2073.5790861,52.8581722%2073.8686292,52.5686292%20C74.1581722,52.2790861%2074.5581722,52.1%2075,52.1%20Z'%20transform='translate(2)'/%3e%3cpath%20d='M1,37.3%20C1.4418278,37.3%201.8418278,37.4790861%202.13137085,37.7686292%20C2.4209139,38.0581722%202.6,38.4581722%202.6,38.9%20C2.6,39.3418278%202.4209139,39.7418278%202.13137085,40.0313708%20C1.8418278,40.3209139%201.4418278,40.5%201,40.5%20C0.5581722,40.5%200.1581722,40.3209139%20-0.13137085,40.0313708%20C-0.4209139,39.7418278%20-0.6,39.3418278%20-0.6,38.9%20C-0.6,38.4581722%20-0.4209139,38.0581722%20-0.13137085,37.7686292%20C0.1581722,37.4790861%200.5581722,37.3%201,37.3%20Z'%20transform='translate(2)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3.2,3.2'%20d='M34.2045455%200.5L34.2045455%203.3'%20transform='translate(2)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3.2,3.2'%20d='M41.2045455%2050.3L41.2045455%2053.9'%20transform='translate(2)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3.2,3.2'%20transform='rotate(-180%2058.409091%2053.9)'%20d='M41.2045455%2053.9L73.6136364%2053.9'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3.2,3.2'%20transform='rotate(-180%2017.704545%20.5)'%20d='M0.79545455%200.5L32.6136364%200.5'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3.2,3.2'%20d='M0.79545455%200.5L0.79545455%2036.7'%20transform='translate(2)'/%3e%3c/g%3e%3cg%20fill-rule='nonzero'%20stroke='%23333'%20stroke-width='2.05434783'%3e%3cpath%20d='M2.19007264,0%20L0.947941889,0%20C0.424939467,0%200,0.432411526%200,0.964610327%20L0,40.0897312%20C0,40.5554051%200.359564165,40.9545542%200.817191283,40.9878167%20L1.66707022,41.0876039%20C11.3099274,42.1187391%2018.6125908,43.050087%2025.8038741,46.9750532%20L25.8365617,46.9750532%20C25.8692494,47.0083156%2025.901937,47.0083156%2025.9346247,46.9750532%20C25.9673123,46.9417908%2026,46.9085283%2026,46.8752659%20L26,6.12028621%20C26,5.78766196%2025.8038741,5.45503771%2025.5423729,5.32198801%20C18.7433414,1.76290853%2011.5714286,0%202.19007264,0%20Z'%20transform='translate(13%203)'/%3e%3cpath%20d='M28.1900726,0%20L26.9479419,0%20C26.4249395,0%2026,0.432411526%2026,0.964610327%20L26,40.0897312%20C26,40.5554051%2026.3595642,40.9545542%2026.8171913,40.9878167%20L27.6670702,41.0876039%20C37.3099274,42.1187391%2044.6125908,43.050087%2051.8038741,46.9750532%20L51.8365617,46.9750532%20C51.8692494,47.0083156%2051.901937,47.0083156%2051.9346247,46.9750532%20C51.9673123,46.9417908%2052,46.9085283%2052,46.8752659%20L52,6.12028621%20C52,5.78766196%2051.8038741,5.45503771%2051.5423729,5.32198801%20C44.7433414,1.76290853%2037.5714286,0%2028.1900726,0%20Z'%20transform='matrix(-1%200%200%201%2091%203)'/%3e%3cpath%20d='M19.266998,17.4414766%20C14.8192454,15.6735128%2010.2704076,14.772852%205.82265505,14.772852'%20transform='translate(13%203)'/%3e%3cpath%20d='M19.266998,29.0630982%20C14.8192454,27.2951344%2010.2704076,26.3944736%205.82265505,26.3944736'%20transform='translate(13%203)'/%3e%3cpath%20d='M46.266998,17.4414766%20C41.8192454,15.6735128%2037.2704076,14.772852%2032.822655,14.772852'%20transform='matrix(-1%200%200%201%2092.089654%203)'/%3e%3cpath%20d='M46.266998,29.0630982%20C41.8192454,27.2951344%2037.2704076,26.3944736%2032.822655,26.3944736'%20transform='matrix(-1%200%200%201%2092.089654%203)'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e"
                    alt=""
                  />
                  <div class="sub-title">长篇大论</div>
                  <div class="suggestion">
                    如果您需要长篇创作，您可以向管理员申请最近的GPT模型获取更多Token。您也可以分段创作你的文章，然后再合并成长篇文章
                  </div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="sub small">
                  <img
                    class="icon"
                    src="data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2080%2056'%20class='design-iconfont'%3e%3cg%20fill='none'%20fill-rule='evenodd'%3e%3cg%20fill-rule='nonzero'%20stroke='%23333'%20stroke-width='1.75'%3e%3cpath%20d='M3.77537384,1.87499838%20L22.2229402,1.9105412%20C22.4720372,1.9105412%2022.6975521,2.01150767%2022.8607928,2.17474839%20C23.0240335,2.3379891%2023.125,2.56350404%2023.125,2.81260097%20L23.125,21.2229402%20C23.125,21.4720372%2023.0240335,21.6975521%2022.8607928,21.8607928%20C22.6975521,22.0240335%2022.4720372,22.125%2022.2229402,22.125%20L3.77705977,22.125%20C3.52796285,22.125%203.3024479,22.0240335%203.13920719,21.8607928%20C2.97596648,21.6975521%202.875,21.4720372%202.875,21.2229402%20L2.875,2.77705977%20C2.875,2.52796285%202.97596648,2.3024479%203.13920719,2.13920719%20C3.3024479,1.97596648%203.52796285,1.875%203.77537384,1.87499838%20Z'%20transform='translate(13%202)'/%3e%3cpath%20d='M41,0.875%20C44.0720839,0.875%2046.8533339,2.12020804%2048.8665629,4.13343706%20C50.879792,6.14666608%2052.125,8.92791608%2052.1250045,11.997182%20C52.1151212,15.0659422%2050.8675456,17.8429561%2048.8552509,19.8552509%20C46.8429561,21.8675456%2044.0659422,23.1151212%2041,23.125%20C37.9279161,23.125%2035.1466661,21.879792%2033.1334371,19.8665629%20C31.120208,17.8533339%2029.875,15.0720839%2029.875,12%20C29.875,8.92791608%2031.120208,6.14666608%2033.1334371,4.13343706%20C35.1466661,2.12020804%2037.9279161,0.875%2041,0.875%20Z'%20transform='translate(13%202)'/%3e%3cpath%20d='M13,29.875%20C13.3791322,29.875%2013.7379298,30.0480231%2013.9527427,30.3481508%20L24.9912336,48.6723599%20C24.8025025,49.9355708%2024.4467205,50.1228342%2024.0725187,50.125%20L1.93251159,50.1250145%20C1.5532795,50.1228342%201.1974975,49.9355708%201.00722944,49.6183849%20L12.0472573,30.3481508%20C12.2620702,30.0480231%2012.6208679,29.875%2013,29.875%20Z'%20transform='translate(13%202)'/%3e%3cpath%20d='M46.7697992,29.8749845%20C47.1353434,29.8771594%2047.4743918,30.0677988%2047.6573032,30.3801%20L52.9898454,39.5036624%20C53.0797923,39.6572298%2053.125,39.828574%2053.125,40%20C53.125,40.171426%2053.0797923,40.3427702%2052.9894384,40.4970331%20L47.6577008,49.6192205%20C47.4743918,49.9322012%2047.1353434,50.1228406%2046.7750052,50.125%20L36.2302008,50.1250155%20C35.8646566,50.1228406%2035.5256082,49.9322012%2035.3426968,49.6199%20L30.0101546,40.4963376%20C29.9202077,40.3427702%2029.875,40.171426%2029.875,40%20C29.875,39.828574%2029.9202077,39.6572298%2030.0105616,39.5029669%20L35.3422992,30.3807795%20C35.5256082,30.0677988%2035.8646566,29.8771594%2036.2249948,29.875%20Z'%20transform='translate(13%202)'/%3e%3c/g%3e%3cg%20stroke='%231192A6'%20stroke-width='1.2'%3e%3cpath%20d='M76,-0.6%20C76.4418278,-0.6%2076.8418278,-0.4209139%2077.1313708,-0.13137085%20C77.4209139,0.1581722%2077.6,0.5581722%2077.6,1%20C77.6,1.4418278%2077.4209139,1.8418278%2077.1313708,2.13137085%20C76.8418278,2.4209139%2076.4418278,2.6%2076,2.6%20C75.5581722,2.6%2075.1581722,2.4209139%2074.8686292,2.13137085%20C74.5790861,1.8418278%2074.4,1.4418278%2074.4,1%20C74.4,0.5581722%2074.5790861,0.1581722%2074.8686292,-0.13137085%20C75.1581722,-0.4209139%2075.5581722,-0.6%2076,-0.6%20Z'%20transform='translate(1%204)'/%3e%3cpath%20d='M1,39.4%20C1.4418278,39.4%201.8418278,39.5790861%202.13137085,39.8686292%20C2.4209139,40.1581722%202.6,40.5581722%202.6,41%20C2.6,41.4418278%202.4209139,41.8418278%202.13137085,42.1313708%20C1.8418278,42.4209139%201.4418278,42.6%201,42.6%20C0.5581722,42.6%200.1581722,42.4209139%20-0.13137085,42.1313708%20C-0.4209139,41.8418278%20-0.6,41.4418278%20-0.6,41%20C-0.6,40.5581722%20-0.4209139,40.1581722%20-0.13137085,39.8686292%20C0.1581722,39.5790861%200.5581722,39.4%201,39.4%20Z'%20transform='translate(1%204)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M12.2%2010.4285714L0.8%2010.4285714'%20transform='translate(1%204)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20transform='rotate(-180%2072.3%2039.571429)'%20d='M67.4%2037.5714286L76.2%2037.5714286'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M76.2%203.42857143L76.2%2037.5714286'%20transform='translate(1%204)'/%3e%3cpath%20stroke-linecap='square'%20stroke-dasharray='3,3'%20d='M0.8%2010.4285714L0.8%2039.5714286'%20transform='translate(1%204)'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e"
                    alt=""
                  />
                  <div class="sub-title">模板管理</div>
                  <div class="suggestion">
                    企业可以添加更多场景模板，适应企业自己的业务场景。您可以将自己优质的模板提交管理员，让更多人可以分享您的精美创作
                  </div>
                </div>
              </el-col>
            </el-row> -->
          </div>

          <inspiration :changeSlot="changeSlot" class="inspiration" />

          <chatwindow
            :parentProp="dataFromParent"
            :sendAgent="getAgent"
            :upchatList="upchatList"
            :toChatList="toChatList"
            :agentText="agentText"
            :typing="typing"
            :tip="false"
            :changeTyping="changeTyping"
            chatPlaceholder="点击输入写作需求"
            :messageJson="messageJson"
            :isSlot="isSlot"
          >
            <div
              contenteditable="true"
              @blur="handleBlur"
              @input="updateContent"
              @keydown="handleKeydown"
              v-if="isSlot"
              @click="handleClick"
              v-html="isSlot"
            ></div>
          </chatwindow>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted,watch,nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import request from "@/utils/request";
import chatwindow from "../miGpt/components/chatwindow.vue";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import inspiration from "./components/inspiration.vue";
import chatHistory from "../components/chatHistory.vue";

const router = useRouter();
const route = useRoute();
const propertyName = ref();
const dataFromParent = ref([]);
const typing = ref(false);
const agentText = ref("");
const messageJson = ref([]);
const isSlot = ref(null);
const temporarySlot = ref(null);
const dialogueList = ref([]);

const fileId = ref(null);

const pageNum = ref(1);
const pageSize = ref(15);
const hasMore = ref(true);

if (route.query) {
  const { modelId } = route.query;
  fileId.value = modelId || null;
}
const updateContent = (event) => {
  console.log(event.target, "==aaa");
  temporarySlot.value = event.target.innerHTML;
};
const handleBlur = (event) =>{
   nextTick(() => {
    if(temporarySlot.value === null){
        isSlot.value =null
      }else{
        isSlot.value = wrapWithButton(event.target.outerHTML);
      }
    });
}
const handleKeydown = (event) => {
  if (event.key === "Enter" || event.keyCode === 13) {
    console.log("回车键被按下");
    // 在这里处理回车键的逻辑
    return getAgent("");
  }
  const elementsToRemove = document.querySelectorAll(`.outline`);
  elementsToRemove.forEach((el) => {
    el.parentNode.removeChild(el);
  });
};
function extractTextAndRemoveDiv(htmlString) {
  // 正则表达式匹配所有HTML标签
  const tagRegex = /<[^>]+>/g;

  // 去除所有HTML标签，只留下文本内容
  let textWithoutTags = htmlString.replace(tagRegex, "");

  // 返回去除标签后的纯文本内容，并去除首尾空格
  return textWithoutTags.trim();
}
const getAgent = async (q) => {
  let question = isSlot.value
    ? await extractTextAndRemoveDiv(temporarySlot.value)
    : q;
  console.log(question, "question--------------------");
  if (question == "" || question == null) {
    return;
  }
  temporarySlot.value = null;
  isSlot.value = null;
  handleBlur(undefined)
  let datas = dataFromParent.value;
  agentText.value = "";
  messageJson.value = [];
  dataFromParent.value = datas.concat({
    headImg: "/images/home/headportrait.png",
    name: "我",
    time: "09：12 AM",
    content: question,
    chatType: 0,
    type: "user",
  });
  addchatDetails({
    content: question,
    type: "user",
    isNew: fileId.value ? 0 : 1,
    sessionListId: fileId.value,
    chatType: 3,
  });
  typing.value = true;
  const ctrl = new AbortController();
  let data = dataFromParent.value;

  dataFromParent.value = data.concat({
    headImg: "/images/home/aiimage.png",
    name: "AI说明书",
    time: "09：12 AM",
    content: "",
    chatType: 0,
    type: "assistant",
  });

  // 回答

  let agentArray = dataFromParent.value;
  fetchEventSource(
    import.meta.env.VITE_MODEL_API_URL +
      // "/writing_chat/writing_chat_stream_wenxue?question=" +
      "/llm_chat/stream_chat_with_glm?question=" +
      question,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify([{ question: question }]),

      signal: ctrl.signal,

      openWhenHidden: true,

      onmessage(msg) {
        if (msg.data) {
          // console.log("SSE接收信息", msg.data, JSON.parse(msg.data));
          // const match = JSON.parse(msg.data);
          // if (match.data) {
          //   const contentValue = match.data;
          //   agentText.value += contentValue;
          // }

          const contentRegex = /content='(.*?)'/;
          const match = msg.data.match(contentRegex);
          if (match) {
            const contentValue = match[1];
            agentText.value += contentValue.replace(/\\n/g, "<br>");
            // 正则表达式匹配格式：<br><br>+数字+.（文字内容）：<br>,使用负向前瞻确保不匹配已经被<strong>标签包裹的内容
            // const regex = /(?<!<strong>)<br>\s*<br>\s*(\d+)\.\s*(.*?)：(?!<\/strong>)/g
            const regex = /(?!<strong>)<br>\s*<br>\s*(\d+)\.\s*(.*?)：(?!<\/strong>)/g
            // 检查文本是否符合格式，并进行格式化
            agentText.value = agentText.value.replace(regex, (match, p1, p2) => {
              return `<strong><br><br>${p1}. ${p2}：</strong>`;
            });
            dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value;
          }
        } else {
          console.log("SSE接收信息 非指定类型", msg);
        }
      },

      onclose() {
        console.log("SSE接收信息 断开"); // 监听后端断开，前端主动断开
        typing.value = false;
        agentText.value = agentText.value;

        agentArray[agentArray.length - 1].content = agentText.value;
        agentArray[agentArray.length - 1].messageJson = messageJson.value;

        dataFromParent.value = agentArray;
        // ?content=${agentText.value}&type=assistant&readFileListId=${readId.value}
        addchatDetails({
          content: agentText.value,
          type: "assistant",
          isNew: fileId.value ? 0 : 1,
          sessionListId: fileId.value,
          chatType: 3,
        });
        getHistory(1)
        ctrl.abort();
      },

      onerror(err) {
        console.log("SSE接收信息 异常");
        typing.value = false;

        throw err; //必须throw才能停止
      },
    }
  );

  // ------------------------
};

const addchatDetails = async (option) => {
  const response = await request.post(`/system/chat_details`, option);
  if (response.code === 200) {
    console.log("操作成功");
    fileId.value = response.data.sessionListId;
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};

const chatListId2 = (item) => {
  fileId.value = item.id;
  getChatDetailsList();
};

const getChatDetailsList = async () => {
  const response = await request.get(
    `/system/chat_details/list?sessionListId=${fileId.value}&pageNum=1&pageSize=10000`
  );
  if (response.code === 200) {
    console.log("操作成功");
    dataFromParent.value = [];
    agentText.value = "";
    dataFromParent.value = response.data;
    typing.value = false;
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};
const changeSlot = (val) => {
  isSlot.value = wrapWithButton(val);
  console.log(val, "================ava");
  temporarySlot.value = val;
};
const upchatList = (content) => {};

const toChatList = (e) => {};
const changeTyping = (val) => {
  typing.value = val;
};
function wrapWithButton(text) {
  // 使用正则表达式匹配方括号内的内容
  const regex = /\[(.*?)\]/g;

  // 替换匹配到的内容为<button>标签
  let transformedText = text.replace(regex, (match, p1) => {
    // p1 是第一个捕获组，即方括号内的内容
    return `<el-button text class="slot-button replace" >${p1}</el-button>`;
  });

  // 将整个文本包装在<div>标签中
  return `<div class="slot-div my-input">${transformedText}</div>`;
}
const handleClick = (event) => {
  console.log(event.target.tagName, "---");
  if (event.target.tagName == "EL-BUTTON") {
    event.target.classList.add("outline");
    const siblings = event.target.parentNode.querySelectorAll(".replace");
    for (let sibling of siblings) {
      if (sibling !== event.target) {
        sibling.classList.remove("outline");
      }
    }
  }
};
const getHistory = async (p) => {
  if (p == 1) {
    pageNum.value = 1;
    hasMore.value = true;
    dialogueList.value = [];
  }
  if (!hasMore.value) {
    return;
  }
  const response = await request.get(
    `/system/chat_list/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}`
  );

  if (response.code === 200) {
    typing.value = false;
    let data = dialogueList.value;
    let page = pageNum.value;
    dialogueList.value = data.concat(response.rows);
    if (response.total === dialogueList.value.length) {
      hasMore.value = false;
    } else {
      pageNum.value = page + 1;
    }
  }
};
getHistory();
// 生命周期钩子
onMounted(() => {
  if (route.query.chatid) {
    fileId.value = route.query.chatid;
      getChatDetailsList();
    }
});
watch(
  () => router.currentRoute.value,
  (newValue) => {
    fileId.value = route.query.chatid;
    getChatDetailsList();
  },
  { immediate: true }
)
</script>

<style scoped lang="less">
.inspiration {
  position: fixed;
  bottom: 12vh;
  z-index: 1;
  left: 32%;
}
.penandink {
  width: 100%;
  height: 100%;
  .penandink-content {
    width: 100%;
    height: 100%;

    display: flex;
    .penandink-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      padding: 24px 0 24px 24px;
      background: #e9ebf7;
      .penandink-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }
    }
    .penandink-content-right {
      flex: 1;
      overflow: hidden;
      height: 100%;
      padding-bottom: 24px;
      .chat-content-right-box {
        margin: 0 auto;
        width: 992px;
        height: 100%;
        position: relative;

        .pen {
          // background-image: url("/images/pic_create-ClZbD3pZ.png");
          // background-repeat: no-repeat;
          // background-size: contain;
          // background-position: center 100px;
          // height: 500px;
          padding: 0 30px;
          position: absolute;
          text-align: center;
          width: 100%;
          img {
            width: 800px;
            margin: 0 auto;
          }
          .sub {
            margin: 0 auto;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px 20px;
            background-color: rgba(255, 255, 255, 0.5);
            border-radius: 5px;
            img {
              margin: 0 auto;
              width: 70px;
            }
            .sub-title {
              font-size: 14px;
              font-weight: 500;
              margin-top: 10px;
              margin-bottom: 10px;
              color: #333;
            }
            .suggestion {
              font-size: 12px;
              text-align: center;
              color: gray;
              line-height: 20px;
            }
          }
        }
      }
    }
  }
}
</style>
<style lang="less">
.slot-button {
  background-color: #e6f7fa;
  color: #00748c;
  border-radius: 2px;
  padding: 2px;
  margin: 2px;
  font-size: 14px;
  cursor: pointer;
}
.slot-div {
  user-modify: read-write-plaintext-only;
  -webkit-user-modify: read-write-plaintext-only;
  border-width: 0;
  resize: none;
  outline: none;
  el-button {
    outline: none;
    border: none;
    letter-spacing: inherit;
    cursor: inherit;
    -webkit-user-modify: read-only;
    cursor: pointer;
  }
}
my-input .replace:focus-visible,
.my-input .replace.outline {
  border-width: 2px;
  resize: both;
  outline: #000 auto 0.0625rem;
}
.penandink-menu {
  width: 100%;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #909399;
  --el-menu-active-color: #021f51;
}
</style>
