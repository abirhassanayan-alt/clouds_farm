// Reads a photo picked by the owner and shrinks it so it fits comfortably in browser storage.
export function readImage(file: File, max = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return reject(new Error('type'))
    if (file.size > 15 * 1024 * 1024) return reject(new Error('size'))
    const fr = new FileReader()
    fr.onerror = () => reject(new Error('read'))
    fr.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('decode'))
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
        const x = c.getContext('2d')
        if (!x) return reject(new Error('canvas'))
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.8))
      }
      img.src = String(fr.result)
    }
    fr.readAsDataURL(file)
  })
}
