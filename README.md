# 工程作品集

这里收录我做过的嵌入式、机器人和软硬件联调项目。

## 工创赛物流搬运机器人

[![物流搬运机器人](https://raw.githubusercontent.com/fofarup/competition-logistics-robot/main/media/robot.jpg)](https://github.com/fofarup/competition-logistics-robot)

从 2025 年 8 月参赛版到后续迭代。我的工作包括 STM32 底盘调试、机械臂末端定位、CAN 步进驱动联调和自研主控板。

[项目架构、源码和照片](https://github.com/fofarup/competition-logistics-robot) · [比赛和调试视频](https://github.com/fofarup/competition-logistics-robot/releases/tag/showcase-v1)

[2025 年 8 月参赛版完整演示（1 分 48 秒）](https://github.com/fofarup/robotics-portfolio/releases/download/demo-v1/logistics-robot.mp4)

## Bao Arm｜语音控制六轴机械臂

<a href="https://github.com/fofarup/bao-arm-voice-control"><img src="https://raw.githubusercontent.com/fofarup/bao-arm-voice-control/main/media/bao-arm-assembly.jpg" alt="Bao Arm 六轴机械臂实拍" width="260"></a>

在 Jyker-Arm 的机械结构上实现语音和文字控制。用 DeepSeek 把「握个手」「跳个舞」等口语指令转成动作序列，再由程序校验并通过串口控制。上位机包含关节角反馈、3D 视图和末端定位，另有 MATLAB D-H 建模脚本。

[项目架构与源码](https://github.com/fofarup/bao-arm-voice-control) · [完整实机演示（2 分 37 秒）](https://github.com/fofarup/bao-arm-voice-control/releases/download/showcase-v1/bao-arm-demo.mp4)

## FoodCam｜ESP32-S3 食物识别

<a href="https://github.com/fofarup/foodcam-esp32#安卓实机界面"><img src="https://raw.githubusercontent.com/fofarup/foodcam-esp32/main/media/android-report-screens.png" alt="FoodCam 安卓实机界面，包含识别结果、历史记录和设备连接" width="620"></a>

用 OV3660 采图，ESP32-S3 经手机热点调用 DeepSeek 识别六类主食。安卓 APP 显示实时画面，通过蓝牙触发拍照、接收结果并保存识别记录。

[项目架构与两端源码](https://github.com/fofarup/foodcam-esp32) · [实机界面](https://github.com/fofarup/foodcam-esp32#安卓实机界面)

## 基于 STM32 的物联网智能窗

<a href="https://github.com/fofarup/stm32-iot-smart-window"><img src="https://raw.githubusercontent.com/fofarup/stm32-iot-smart-window/main/media/demo.jpg" alt="智能窗样机与平板界面" width="620"></a>

大一期间完成的智能家居样机。STM32 采集环境数据，ESP8266 接入阿里云，支持远程监测以及窗户和照明控制。

[项目介绍](https://github.com/fofarup/stm32-iot-smart-window) · [实机视频](https://github.com/fofarup/stm32-iot-smart-window/releases/tag/demo-v1)

## STM32 智能语音密码锁

<a href="https://github.com/fofarup/stm32-voice-lock"><img src="https://raw.githubusercontent.com/fofarup/stm32-voice-lock/main/media/test-22.jpg" alt="语音密码锁样机" width="480"></a>

独立设计 STM32F103C8T6 控制板，集成稳压、矩阵键盘、蜂鸣器与语音模块接口，接入 OLED 和舵机完成样机联调。

[项目说明、PCB 与实物照片](https://github.com/fofarup/stm32-voice-lock)

## STM32 旋转式 POV LED 显示板

<a href="https://github.com/fofarup/pov-led-rotor"><img src="https://raw.githubusercontent.com/fofarup/pov-led-rotor/main/media/pcb-render.jpg" alt="POV 显示板渲染" width="620"></a>

完成原理图、PCB 和手工焊接。旋转板集成 LED 移位与锁存驱动、位置检测和无线供电接收电路。

[电路说明和手焊实物](https://github.com/fofarup/pov-led-rotor)

## 睿抗 2026 智慧养老机器人

<a href="https://github.com/fofarup/raicom-2026-voice-dispatch"><img src="https://raw.githubusercontent.com/fofarup/raicom-2026-voice-dispatch/main/media/competition.png" alt="睿抗赛事现场" width="400"></a>

负责语音交互和 ROS 2 任务调度，串联离线 ASR、DeepSeek 意图提取、机器人任务分发和 TTS 状态反馈。

[个人贡献、系统架构和赛场照片](https://github.com/fofarup/raicom-2026-voice-dispatch)

## 嵌入式驱动小项目

### FM33LC04X 双路温度采集

<a href="https://github.com/fofarup/fm33lc04x-dual-temperature#历史串口记录"><img src="https://raw.githubusercontent.com/fofarup/fm33lc04x-dual-temperature/main/media/dual-channel-serial.jpg" alt="两路 T117Z 的历史串口读数" width="440"></a>

复旦微 FM33LC04X 用两路软件 I²C 分别读取同地址的 T117Z，校验 CRC 后通过串口输出两组温度。

[源码、接线示意和串口记录](https://github.com/fofarup/fm33lc04x-dual-temperature)

<!-- 后续项目在这里增加二级标题、项目照片、三行简介和仓库链接。 -->
