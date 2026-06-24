<template>
  <view class="sc-3d-viewer">
    <view v-if="!threeReady" class="sc-3d-viewer__fallback">
      <view class="sc-3d-viewer__fallback-icon"></view>
      <text class="sc-3d-viewer__fallback-text">3D预览加载中...</text>
    </view>
    <view v-else class="sc-3d-viewer__scene" :id="canvasId"></view>
    <view v-if="loading && threeReady" class="sc-3d-viewer__progress">
      <view class="sc-3d-viewer__progress-bar">
        <view class="sc-3d-viewer__progress-fill" :style="{ width: progress + '%' }"></view>
      </view>
      <text class="sc-3d-viewer__progress-text">{{ progress }}%</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  modelUrl: { type: String, default: '' },
  autoRotate: { type: Boolean, default: true },
  canvasId: { type: String, default: 'sc-3d-canvas' }
})

const emit = defineEmits(['loaded', 'error'])

const loading = ref(true)
const progress = ref(0)
const threeReady = ref(false)

let scene, camera, renderer, model, animationId
let touchStartX = 0, touchStartY = 0
let rotationX = 0, rotationY = 0
let lastDistance = 0
let targetScale = 1

const init = async () => {
  try {
    const THREE = await import('three')
    threeReady.value = true

    setTimeout(() => {
      setupScene(THREE)
    }, 100)
  } catch (e) {
    console.warn('three.js not available')
    threeReady.value = false
  }
}

const setupScene = (THREE) => {
  const sysInfo = uni.getSystemInfoSync()
  const width = sysInfo.windowWidth
  const height = 500

  try {
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0, 5)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0x00d4ff, 0.8)
    directionalLight.position.set(5, 5, 5)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0x7c4dff, 0.5, 100)
    pointLight.position.set(-5, -5, 5)
    scene.add(pointLight)

    addPlaceholder(THREE)
    loading.value = false
    animate(THREE)
  } catch (e) {
    console.warn('3D scene setup failed', e)
    threeReady.value = false
  }
}

const addPlaceholder = (THREE) => {
  const geometry = new THREE.IcosahedronGeometry(1.5, 1)
  const material = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.6
  })
  model = new THREE.Mesh(geometry, material)
  scene.add(model)
}

const animate = (THREE) => {
  animationId = requestAnimationFrame(() => animate(THREE))
  if (model && props.autoRotate) {
    model.rotation.y += 0.005
  }
}

const onTouchStart = (e) => {
  if (e.touches && e.touches.length === 1) {
    touchStartX = e.touches[0].x
    touchStartY = e.touches[0].y
  } else if (e.touches && e.touches.length === 2) {
    const dx = e.touches[0].x - e.touches[1].x
    const dy = e.touches[0].y - e.touches[1].y
    lastDistance = Math.sqrt(dx * dx + dy * dy)
  }
}

const onTouchMove = (e) => {
  if (!model) return
  if (e.touches && e.touches.length === 1) {
    const deltaX = e.touches[0].x - touchStartX
    const deltaY = e.touches[0].y - touchStartY
    rotationY += deltaX * 0.01
    rotationX += deltaY * 0.01
    model.rotation.y = rotationY
    model.rotation.x = rotationX
    touchStartX = e.touches[0].x
    touchStartY = e.touches[0].y
  } else if (e.touches && e.touches.length === 2) {
    const dx = e.touches[0].x - e.touches[1].x
    const dy = e.touches[0].y - e.touches[1].y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const delta = distance - lastDistance
    targetScale = Math.max(0.5, Math.min(3, targetScale + delta * 0.005))
    model.scale.setScalar(targetScale)
    lastDistance = distance
  }
}

const onTouchEnd = () => {
  lastDistance = 0
}

const resetView = () => {
  if (model) {
    rotationX = 0
    rotationY = 0
    targetScale = 1
    model.rotation.set(0, 0, 0)
    model.scale.setScalar(1)
  }
}

defineExpose({ resetView })

onMounted(() => {
  init()
})

onBeforeUnmount(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style lang="scss" scoped>
.sc-3d-viewer {
  position: relative;
  width: 100%;
  height: 500rpx;
  background: #0a0e27;
  border-radius: 24rpx;
  overflow: hidden;

  &__scene {
    width: 100%;
    height: 100%;
  }

  &__fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 20rpx;

    &-icon {
      width: 80rpx;
      height: 80rpx;
      border: 4rpx solid rgba(0, 212, 255, 0.3);
      border-radius: 50%;
      position: relative;
      animation: fallbackPulse 2s ease-in-out infinite;

      &::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 40rpx;
        height: 40rpx;
        border: 3rpx solid rgba(0, 212, 255, 0.5);
        border-radius: 50%;
      }
    }

    &-text {
      font-size: 24rpx;
      color: #8b8fa3;
    }
  }

  &__progress {
    position: absolute;
    bottom: 40rpx;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;

    &-bar {
      width: 320rpx;
      height: 8rpx;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4rpx;
      overflow: hidden;
    }

    &-fill {
      height: 100%;
      background: linear-gradient(90deg, #00d4ff, #7c4dff);
      border-radius: 4rpx;
      transition: width 0.3s ease;
    }

    &-text {
      font-size: 22rpx;
      color: #00d4ff;
    }
  }
}

@keyframes fallbackPulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.1); }
}
</style>
