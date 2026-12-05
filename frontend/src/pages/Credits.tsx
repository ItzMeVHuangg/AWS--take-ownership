const CREDITS = [
  { file: 'macbook-air-m1.jpg', device: 'MacBook Air (M1)', author: 'L', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Macbook_Air_M1_Silver_PNG.png' },
  { file: 'thinkpad-t14.jpg', device: 'Lenovo ThinkPad T14', author: 'Edvard10', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:ThinkPad_T14.jpg' },
  { file: 'dell-xps-13.jpg', device: 'Dell XPS 13', author: 'Green-Curtain', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Dell_XPS_13_9350.jpg' },
  { file: 'iphone-13-pro.jpg', device: 'iPhone 13 Pro', author: 'Hajoon0102', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Back_of_the_iPhone_13_Pro.jpg' },
  { file: 'pixel-6.jpg', device: 'Google Pixel 6', author: 'IXTA9839', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Google_Pixel_6_Sorta_Seafoam_rear_bottom-left.jpg' },
  { file: 'fairphone-4.jpg', device: 'Fairphone 4', author: 'Mirko Grünenthal', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Fairphone_r%C3%BCckseite.jpg' },
  { file: 'ipad-9th-generation.jpg', device: 'iPad 10.2-inch', author: 'Piscopro', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:IPad_10.2%E2%80%91inch.png' },
  { file: 'galaxy-tab-s8-ultra.jpg', device: 'Samsung Galaxy Tab S8 Ultra', author: 'Dylan240', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_Tab_S8_Ultra.jpg' },
  { file: 'usb-c-charger-20w.jpg', device: 'Sạc USB-C 20 W', author: 'Imgrenb', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Baseus_CCCP20UE_20W_USB_charger-0.jpg' },
  { file: 'airpods-pro.jpg', device: 'AirPods Pro thế hệ 2', author: 'Hajoon0102', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:AirPods_Pro_(2nd_generation).jpg' },
]

export default function Credits() {
  return (
    <div className="page-wrap" style={{ maxWidth: 700 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nguồn ảnh</h1>
      <p style={{ marginBottom: '1rem', color: '#4a7a8a' }}>Tất cả ảnh sản phẩm từ Wikimedia Commons, được thay đổi kích thước và lưu dưới dạng JPEG.</p>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--bg)' }}>
              <th style={{ padding: '0.5rem 0.75rem' }}>Thiết bị</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Tác giả</th>
              <th style={{ padding: '0.5rem 0.75rem' }}>Giấy phép</th>
            </tr>
          </thead>
          <tbody>
            {CREDITS.map(c => (
              <tr key={c.file} style={{ borderBottom: '1px solid var(--bg)' }}>
                <td style={{ padding: '0.5rem 0.75rem' }}>{c.device}</td>
                <td style={{ padding: '0.5rem 0.75rem' }}>{c.author}</td>
                <td style={{ padding: '0.5rem 0.75rem' }}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cerulean)' }}>{c.license}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
