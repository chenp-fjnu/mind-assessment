// 双 App 互跳：心智探索局（本小程序）→ 桃气脑力（微信小游戏，AppID 见 GameBuddy/game/project.config.json）
// 平台规则（2026）：
// - wx.navigateToMiniProgram 跳小游戏自基础库 1.6.0 起支持，无需在 app.json 配跳转白名单
// - 必须由用户点击触发（bindtap），跳转前微信统一弹确认弹窗，用户取消回调 fail（errMsg 含 cancel）
// - 正式版只能跳正式版；开发期如需跳体验版，传 envVersion: 'trial'
const TAOQI_GAME_APPID = 'wxb2cd197d8a991e4c'

// 入口卡元数据（训练页顶部入口使用）
const TAOQI_GAME = {
  appId: TAOQI_GAME_APPID,
  name: '桃气脑力',
  desc: '经典益智小游戏 · 图形闯关 / 数独 / 成语接龙',
}

// 跳转桃气脑力。用户取消（cancel）静默 resolve，不视为错误；
// 其余失败统一 Toast 提示并 reject。返回 Promise，便于单测。
function jumpToTaoqiGame() {
  return new Promise((resolve, reject) => {
    if (typeof wx.navigateToMiniProgram !== 'function') {
      if (typeof wx.showToast === 'function') {
        wx.showToast({ title: '当前微信版本过低，无法跳转', icon: 'none' })
      }
      reject(new Error('navigateToMiniProgram unsupported'))
      return
    }
    wx.navigateToMiniProgram({
      appId: TAOQI_GAME_APPID,
      // 小游戏 path 只传 query 部分，GameBuddy 侧可用 wx.getLaunchOptionsSync 读 query.from
      path: '?from=ma',
      extraData: { from: 'mind-quest' },
      success: () => resolve(),
      fail: (err) => {
        const msg = (err && (err.errMsg || err.error)) || ''
        if (msg.indexOf('cancel') >= 0) {
          // 用户在系统确认弹窗点了取消，静默处理
          resolve()
          return
        }
        if (typeof wx.showToast === 'function') {
          wx.showToast({ title: '跳转失败，请稍后再试', icon: 'none' })
        }
        reject(new Error(msg || 'navigate fail'))
      },
    })
  })
}

module.exports = {
  TAOQI_GAME_APPID,
  TAOQI_GAME,
  jumpToTaoqiGame,
}
