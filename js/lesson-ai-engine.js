// Mô-đun Soạn Giáo án Tích hợp chuẩn NotebookLM (Phân tích sâu Giáo trình + PPCT) & Gemini AI đa mô hình (v3.7.9)
window.GDNN_LESSON_AI = (function () {
  function normKey(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d").replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  // Kho kịch bản chuyên sâu theo chuẩn Giáo án mẫu GA_MD01_Bài_1 (Trung tâm GDNN-GDTX Hoài Ân)
  const BUILTIN_CNTT_BLUEPRINTS = [
    {
      match: ["an toan lao dong", "bao ve moi truong"],
      mucTieuKienThuc: [
        "- Trình bày được khái niệm an toàn lao động, vệ sinh lao động và các nguyên tắc bảo đảm an toàn, vệ sinh lao động;",
        "- Trình bày được cách xử lý tai nạn lao động khi có cháy, nổ và quy trình cấp cứu khi bị điện giật (trường hợp nạn nhân tỉnh, bất tỉnh, ngưng thở ngưng tim);",
        "- Nhận diện được các bệnh thường gặp (hội chứng ống cổ tay, rối loạn thị giác, đau thắt lưng, mệt mỏi) và các tai nạn thường gặp (cơ xương khớp, chấn thương lặp đi lặp lại, đau đầu, béo phì) trong sử dụng CNTT – TT; trình bày được cách bố trí ánh sáng, tư thế làm việc và thư giãn phòng ngừa;",
        "- Nêu được tác hại của rác thải điện tử, công dụng của việc tái chế các bộ phận máy tính, cách thiết lập các lựa chọn tiết kiệm năng lượng (Power Options) và khái niệm, cách phòng chống ô nhiễm ánh sáng, tiếng ồn, nhiệt độ."
      ].join("\n"),
      mucTieuKyNang: [
        "- Thực hiện đúng quy trình kiểm tra an toàn điện, bố trí màn hình, ánh sáng, điều chỉnh tư thế ngồi và thực hành bài tập bảo vệ mắt, thư giãn cơ xương khớp khi làm việc với máy tính;",
        "- Thiết lập thành thạo các chế độ tiết kiệm năng lượng (Balanced, Power saver, High performance) trong Control Panel của hệ điều hành Windows;",
        "- Thực hiện được thao tác giả định xử lý khi có cháy, nổ, tách nguồn điện an toàn và sơ cứu điện giật, phân loại rác thải điện tử đúng quy định tại phòng máy."
      ].join("\n"),
      mucTieuThaiDo: [
        "- Có thái độ học tập tích cực, chịu khó nghiên cứu nội dung bài học và các quy định an toàn để bảo vệ bản thân, gia đình và xã hội;",
        "- Chấp hành nghiêm túc quy định an toàn điện, phòng chống cháy nổ, bảo vệ thiết bị và bảo vệ môi trường tại phòng thực hành."
      ].join("\n"),
      thietBi: [
        "- Hồ sơ giảng dạy & học liệu: Giáo án tích hợp, Giáo trình Mô đun 01 (An toàn lao động, an ninh mạng), bài trình chiếu Slide, Bảng quy trình thực hành 5 bước, Phiếu hướng dẫn thực hành, Bảng sai hỏng thường gặp, Phiếu đánh giá kết quả, Phiếu học tập trắc nghiệm.",
        "- Thiết bị, dụng cụ & phần mềm: Máy tính cài đặt hệ điều hành Windows, màn hình chiếu/máy chiếu, nguồn điện ổn định có cầu dao/aptomat bảo vệ, bình chữa cháy mẫu, dụng cụ cách điện (gậy gỗ khô/nhựa), thùng phân loại rác thải điện tử mẫu, bảng, bút lông."
      ].join("\n"),
      danNhap: "Tình huống thực tế: Quan sát hình ảnh người ngồi sai tư thế trước máy tính gây mỏi cổ, khô mắt và tình huống chập điện ổ cắm trong phòng máy tính tại địa phương.",
      danNhapGV: "- Trình chiếu slide hình ảnh tình huống thực tế.\n- Đặt câu hỏi phát vấn: Nếu gặp sự cố chập điện hoặc ngồi làm việc lâu gây mỏi mắt, đau lưng thì cần xử lý và phòng tránh thế nào?\n- Tổng hợp ý kiến, dẫn dắt vào bài học.",
      lyThuyet: [
        "3.1.1. Khái niệm: An toàn lao động, Vệ sinh lao động, nguyên tắc ATVSLĐ.",
        "3.1.2. Xử lý tai nạn lao động: Quy trình xử lý khi có cháy, nổ (cảnh báo, ngắt điện, chữa cháy) và khi bị điện giật (tách nguồn điện bằng vật cách điện, sơ cứu khi tỉnh/bất tỉnh, tuyệt đối không đổ nước, đắp bùn, cạo gió).",
        "3.1.3. ATLĐ trong CNTT & Bảo vệ môi trường: Bệnh/tai nạn thường gặp; bố trí ánh sáng, tư thế ngồi thẳng, bài tập bảo vệ mắt; tác hại rác thải điện tử, tái chế linh kiện; 3 chế độ Power Options; ô nhiễm ánh sáng, tiếng ồn, nhiệt độ.",
        "3.1.4. Quy trình thực hành 5 bước: B1: Kiểm tra an toàn & bố trí chỗ ngồi; B2: Khởi động máy, tư thế ngồi & bảo vệ mắt; B3: Thiết lập Power Options; B4: Xử lý tình huống cháy nổ/điện giật & phân loại rác điện tử; B5: Tắt máy & vệ sinh vị trí."
      ].join("\n"),
      trinhTu: [
        "- Thao tác mẫu chi tiết 5 bước tại phòng máy:",
        "  + B1: Kiểm tra dây nguồn, aptomat, điều chỉnh ghế/màn hình ngang tầm mắt.",
        "  + B2: Bật máy, ngồi thẳng lưng, gõ phím nhẹ nhàng, tập nhìn xa 20 phút/chớp mắt chậm 10 lần.",
        "  + B3: Mở Control Panel (Large icons) → Power Options → chọn Balanced / Power saver.",
        "  + B4: Thực hành giả định ngắt cầu dao, dùng gậy cách điện, sơ cứu và phân loại rác điện tử.",
        "  + B5: Shut down máy đúng cách, ngắt nguồn, thu dọn bàn máy.",
        "- Thực hành lần 1: Học viên làm thử có hướng dẫn."
      ].join("\n"),
      saiHongSummary: "- Ngồi sai tư thế, đặt màn hình lệch hoặc bị chói sáng cửa sổ.\n- Quên chớp mắt, nhìn màn hình liên tục gây khô mắt, đau đầu.\n- Chọn nhầm chế độ High performance gây hao điện, nóng máy.\n- Tiếp xúc trực tiếp nạn nhân điện giật hoặc đổ nước, thoa dầu khi sơ cứu.\n- Tắt máy bằng nút nguồn cứng hoặc bỏ lẫn rác thải điện tử vào rác sinh hoạt.\n(Chi tiết tại Phụ lục 2)",
      phuLuc1: [
        { tt: "1", buoc: "Bước 1: Kiểm tra an toàn điện, thiết bị và bố trí vị trí ngồi", pp: "- Kiểm tra dây nguồn, ổ cắm, aptomat khu vực máy tính.\n- Điều chỉnh ghế, bàn và màn hình đặt thẳng trước mặt, ngang tầm mắt hoặc thấp hơn.\n- Kiểm tra ánh sáng cửa sổ ở một bên, kéo rèm tránh nắng chiếu trực tiếp.", tb: "Máy tính, bàn ghế điều chỉnh, nguồn điện có aptomat bảo vệ, rèm cửa sổ.", luuY: "- Không cắm/rút phích điện khi tay ướt.\n- Tránh đặt màn hình lệch sang một bên hoặc ngược sáng." },
        { tt: "2", buoc: "Bước 2: Khởi động máy tính và thực hành tư thế ngồi, bảo vệ mắt", pp: "- Bật công tắc nguồn, màn hình và đăng nhập Windows.\n- Ngồi lưng thẳng, chân vuông góc đặt phẳng trên sàn, khuỷu tay thả lỏng hai bên.\n- Gõ phím nhẹ nhàng, không cố định cổ tay.\n- Thực hành bài tập mắt: mỗi 20 phút nhìn xa 10–15 giây và chớp mắt chậm 10 lần.", tb: "Máy tính bàn/laptop, bàn phím, chuột, tài liệu hướng dẫn tư thế ngồi chuẩn.", luuY: "- Tránh khom lưng, cúi gập cổ hoặc nhìn màn hình liên tục không chớp mắt.\n- Nghỉ giải lao 5 phút để xoay cổ, duỗi tay chân." },
        { tt: "3", buoc: "Bước 3: Thiết lập chế độ tiết kiệm năng lượng (Power Options)", pp: "- Nhấn phím Windows + R, gõ \"control\" và nhấn Enter (hoặc mở Control Panel từ Start).\n- Tại mục View by chọn Large icons → nhấp chọn Power Options.\n- Chọn Balanced (recommended) hoặc Power saver cho tác vụ văn phòng.\n- Nhấp Change plan settings để đặt thời gian tắt màn hình (Turn off the display) phù hợp.", tb: "Máy tính cài đặt hệ điều hành Windows, màn hình chiếu hướng dẫn.", luuY: "- Tránh chọn High performance khi không chạy tác vụ nặng vì gây hao điện, nóng máy và giảm tuổi thọ thiết bị." },
        { tt: "4", buoc: "Bước 4: Xử lý tình huống cháy nổ, điện giật và phân loại rác điện tử", pp: "- Cháy nổ: Giữ bình tĩnh, hô hoán/nhấn chuông báo cháy, ngắt cầu dao điện, thao tác bình chữa cháy mẫu.\n- Điện giật: Ngắt aptomat hoặc dùng gậy gỗ khô/nhựa tách nguồn điện; đặt nạn nhân nằm ngửa nơi thoáng khí; mô phỏng ép tim 1/3 dưới xương ức sâu 4–6 cm (60–100 lần/phút).\n- Nhận diện và bỏ pin cũ, chuột/linh kiện hỏng vào thùng rác thải điện tử riêng.", tb: "Bình chữa cháy mẫu, gậy gỗ khô/nhựa cách điện, thùng phân loại rác điện tử mẫu.", luuY: "- Tuyệt đối không chạm tay trần vào nạn nhân khi chưa ngắt điện.\n- Không đổ nước, đắp bùn, thoa dầu hay cạo gió cho nạn nhân điện giật." },
        { tt: "5", buoc: "Bước 5: Kiểm tra tổng thể, tắt máy đúng quy trình và vệ sinh vị trí", pp: "- Đóng toàn bộ cửa sổ phần mềm đang mở.\n- Vào Start → Power → Shut down để tắt máy đúng quy trình.\n- Tắt công tắc màn hình, ngắt nguồn ổ cắm theo quy định phòng máy.\n- Lau bụi màn hình, bàn phím bằng khăn mềm và xếp ghế gọn gàng.", tb: "Khăn mềm lau thiết bị, giỏ/thùng thu gom rác đúng quy định.", luuY: "- Không bấm giữ nút nguồn cứng hoặc rút dây điện trực tiếp khi máy chưa tắt hẳn.\n- Không dùng khăn ướt sũng nước lau thiết bị điện." }
      ],
      phuLuc2: [
        { tt: "1", loi: "Ngồi sai tư thế, màn hình bị chói sáng gây mỏi cổ, đau lưng và nhức mắt.", nn: "Chưa điều chỉnh độ cao ghế và màn hình ngang tầm mắt; đặt màn hình đối diện hoặc quay lưng trực tiếp ra cửa sổ.", kp: "Đặt màn hình thẳng trước mặt, ngang hoặc thấp hơn tầm mắt; bố trí cửa sổ ở một bên và kéo rèm che nắng; ngồi lưng thẳng, chân vuông góc sàn." },
        { tt: "2", loi: "Khô mắt, nóng rát mắt và đau đầu khi thực hành lâu trên máy tính.", nn: "Tập trung nhìn màn hình liên tục làm giảm số lần chớp mắt (chỉ còn khoảng 2/3 bình thường) và không nghỉ ngắt quãng.", kp: "Áp dụng bài tập mỗi 20 phút nhìn ra xa 10–15 giây, chớp mắt chậm 10 lần; nghỉ giải lao 5 phút để xoay cổ, thư giãn mắt." },
        { tt: "3", loi: "Máy tính chạy nóng, hao điện hoặc tự tắt màn hình quá nhanh/quá chậm.", nn: "Chọn nhầm chế độ High performance cho tác vụ nhẹ hoặc chưa thiết lập đúng thông số thời gian trong Power Options.", kp: "Vào Control Panel → Power Options, chọn Balanced (recommended) hoặc Power saver; tùy chỉnh thời gian tắt màn hình và chế độ ngủ hợp lý." },
        { tt: "4", loi: "Xử lý sai cách khi cấp cứu điện giật (chạm trực tiếp nạn nhân, đổ nước, cạo gió).", nn: "Hoảng loạn, thiếu kiến thức về cách điện an toàn và quy trình sơ cứu nạn nhân ngưng thở, ngưng tim.", kp: "Giữ bình tĩnh, ngắt cầu dao hoặc dùng gậy gỗ khô/nhựa tách nguồn điện trước; thực hiện ép tim thổi ngạt đúng kỹ thuật và đưa đi bệnh viện ngay." },
        { tt: "5", loi: "Tắt máy bằng nút nguồn cứng và vứt rác thải điện tử lẫn với rác sinh hoạt.", nn: "Thói quen tắt máy vội vàng, chưa nắm được quy trình Shut down và mức độ độc hại của chì, thủy ngân trong linh kiện.", kp: "Luôn tắt máy qua Start → Power → Shut down; thu gom pin cũ, linh kiện hỏng vào thùng rác thải điện tử riêng để xử lý, tái chế." }
      ],
      phuLuc3: [
        { tt: "1", nd: "Bước 1: Kiểm tra an toàn điện, thiết bị và bố trí vị trí ngồi đạt chuẩn tại phòng máy", diem: "1,0" },
        { tt: "2", nd: "Bước 2: Khởi động máy tính, thực hiện đúng tư thế ngồi và bài tập bảo vệ mắt", diem: "1,0" },
        { tt: "3", nd: "Bước 3: Mở Control Panel và thiết lập đúng chế độ tiết kiệm năng lượng (Power Options)", diem: "2,0" },
        { tt: "4", nd: "Bước 4: Thực hành xử lý tình huống cháy nổ, điện giật và phân loại rác thải điện tử", diem: "1,0" },
        { tt: "5", nd: "Bước 5: Kiểm tra tổng thể, tắt máy đúng quy trình (Shut down) và vệ sinh vị trí", diem: "1,0" },
        { tt: "6", nd: "Xác định và khắc phục được các sai hỏng thường gặp", diem: "1,0" }
      ],
      phuLuc4: [
        { muc: "Nhận biết", q: "Giải pháp phòng, chống tác động của các yếu tố nguy hiểm nhằm bảo đảm không xảy ra thương tật, tử vong đối với con người trong quá trình lao động được gọi là gì?", a: "Vệ sinh lao động", b: "An toàn lao động", c: "Bảo hộ môi trường", d: "Bảo trì thiết bị", ans: "B" },
        { muc: "Thông hiểu", q: "Để tiết kiệm điện năng và bảo vệ tuổi thọ phần cứng khi chỉ lướt web hoặc chạy ứng dụng văn phòng trên Windows, trong Control Panel → Power Options nên chọn chế độ nào?", a: "High performance", b: "Sleep mode", c: "Power saver hoặc Balanced", d: "Hibernation", ans: "C" },
        { muc: "Vận dụng", q: "Khi phát hiện bạn học bị điện giật trong phòng thực hành máy tính, thao tác xử lý đầu tiên đúng quy tắc an toàn là gì?", a: "Chạy lại kéo tay nạn nhân ra ngay lập tức", b: "Đổ nước lên người nạn nhân để hạ nhiệt", c: "Ngắt cầu dao điện hoặc dùng vật cách điện khô tách nguồn điện", d: "Thoa dầu và cạo gió cho nạn nhân", ans: "C" },
        { muc: "Vận dụng thực tiễn", q: "Khi làm việc trên máy tính tại cơ sở đào tạo hoặc ở nhà, để phòng ngừa hội chứng khô mắt và đau cổ vai gáy, người sử dụng cần thực hiện biện pháp nào sau đây?", a: "Đặt màn hình lệch sang một bên và nhìn liên tục không chớp mắt", b: "Điều chỉnh màn hình ngang/thấp hơn tầm mắt, ngồi thẳng lưng và mỗi 20 phút nhìn xa, chớp mắt chậm", c: "Tăng độ sáng màn hình lên mức tối đa và kê bàn cao hơn tầm vai", d: "Đặt màn hình quay thẳng ra cửa sổ có ánh nắng chiếu trực tiếp", ans: "B" }
      ]
    },
    {
      match: ["an ninh mang", "bao mat", "luat an ninh"],
      mucTieuKienThuc: "- Trình bày được các khái niệm cơ bản về an ninh mạng, phần mềm độc hại (Virus, Worm, Trojan, Ransomware), lừa đảo trực tuyến (Phishing) và các hành vi bị nghiêm cấm theo Luật An ninh mạng;\n- Nêu được nguyên tắc đặt mật khẩu mạnh, xác thực hai lớp (2FA), sao lưu dữ liệu an toàn và bảo vệ thông tin cá nhân trên mạng xã hội, giao dịch ngân hàng số.",
      mucTieuKyNang: "- Nhận diện và phòng tránh được liên kết giả mạo, email lừa đảo, tệp đính kèm chứa mã độc;\n- Thiết lập được mật khẩu mạnh, bật Windows Security/Defender, cập nhật bản vá và bật xác thực 2 bước (2FA) trên tài khoản cá nhân.",
      mucTieuThaiDo: "- Nâng cao cảnh giác, tuân thủ nghiêm quy định pháp luật về an ninh mạng và ứng xử văn minh trên không gian mạng.",
      thietBi: "- Hồ sơ giảng dạy: Giáo án, Giáo trình MĐ 01 (Bài 2), Slide minh họa tình huống lừa đảo trực tuyến, Phiếu thực hành 5 bước, Phiếu trắc nghiệm.\n- Thiết bị: Máy tính kết nối Internet có Windows Security, máy chiếu.",
      danNhap: "Tình huống thực tế: Người dân tại địa phương nhận tin nhắn trúng thưởng hoặc cuộc gọi giả danh yêu cầu bấm link lạ và cung cấp mã OTP.",
      lyThuyet: "3.1.1. Luật An ninh mạng & trách nhiệm người dùng.\n3.1.2. Các mối đe dọa phổ biến: Virus, Ransomware, Phishing, giả mạo OTP.\n3.1.3. Quy tắc 5 lớp phòng vệ: Mật khẩu mạnh ≥12 ký tự, 2FA, Windows Security, sao lưu 3-2-1, kiểm tra tên miền HTTPS.",
      trinhTu: "- B1: Kiểm tra trạng thái Windows Security & tường lửa Firewall.\n- B2: Quét nhanh (Quick Scan) máy tính và thiết bị USB.\n- B3: Kiểm tra & đổi mật khẩu mạnh, bật xác thực 2 lớp (2FA).\n- B4: Thực hành phân biệt URL thật/giả và email lừa đảo.\n- B5: Sao lưu tệp quan trọng và đăng xuất an toàn.",
      saiHongSummary: "- Đặt mật khẩu dễ đoán (123456, ngày sinh) và dùng chung cho nhiều tài khoản.\n- Tắt Windows Defender hoặc mở trực tiếp tệp lạ từ USB/Zalo.\n- Chia sẻ mã OTP qua điện thoại hoặc bấm link rút gọn không rõ nguồn gốc.",
      phuLuc4: [
        { muc: "Nhận biết", q: "Phần mềm độc hại mã hóa toàn bộ dữ liệu máy tính và đòi tiền chuộc được gọi là gì?", a: "Adware", b: "Ransomware", c: "Cookie", d: "Firewall", ans: "B" },
        { muc: "Thông hiểu", q: "Đặc điểm nào sau đây tạo nên một mật khẩu mạnh an toàn?", a: "Chỉ gồm ngày tháng năm sinh", b: "Dãy số 12345678", c: "Tối thiểu 12 ký tự kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt", d: "Tên viết thường không dấu", ans: "C" },
        { muc: "Vận dụng", q: "Khi nhận tin nhắn lạ yêu cầu truy cập đường dẫn nhận quà và nhập mã OTP ngân hàng, cần xử lý thế nào?", a: "Nhập thử để kiểm tra", b: "Chuyển tiếp cho bạn bè", c: "Tuyệt đối không bấm link, không cung cấp OTP và chặn/báo cáo nguồn gửi", d: "Chụp ảnh CCCD gửi xác minh", ans: "C" },
        { muc: "Vận dụng thực tiễn", q: "Trước khi mở tài liệu sao chép từ USB lạ vào máy tính phòng thực hành, thao tác an toàn nhất là gì?", a: "Mở ngay tất cả tệp .exe", b: "Quét kiểm tra mã độc bằng Windows Security trước khi mở", c: "Tắt phần mềm diệt virus", d: "Đổi tên ổ đĩa", ans: "B" }
      ]
    },
    {
      match: ["soan thao van ban", "word", "dinh dang van ban", "bang bieu", "nghi dinh 30"],
      mucTieuKienThuc: "- Trình bày được giao diện Microsoft Word, quy tắc gõ tiếng Việt Unicode (Telex/VNI) và thể thức văn bản hành chính theo Nghị định 30/2020/NĐ-CP (Times New Roman, cỡ 13–14, lề chuẩn A4);\n- Nắm vững kỹ thuật định dạng ký tự, đoạn văn (Paragraph), bảng biểu (Table), chèn hình ảnh, tiêu đề đầu/chân trang và thiết lập in ấn.",
      mucTieuKyNang: "- Soạn thảo, căn lề chuẩn (Trên/Dưới 2cm, Trái 3cm, Phải 1,5–2cm), định dạng đúng quốc hiệu, tiêu ngữ, bảng biểu và xuất bản in A4 sạch đẹp.",
      mucTieuThaiDo: "- Cẩn thận, chính xác về chính tả và tuân thủ chuẩn thể thức văn bản hành chính.",
      thietBi: "- Giáo án, Giáo trình MĐ 03 (Xử lý văn bản cơ bản), máy tính cài Microsoft Word + Unikey, mẫu đơn/công văn thực tế, máy in.",
      danNhap: "Tình huống thực tế: Soạn thảo một Đơn đề nghị / Giấy xác nhận chuẩn thể thức để nộp tại UBND xã mà không bị nhảy dòng, lệch lề khi in.",
      lyThuyet: "3.1.1. Thiết lập trang in A4 & lề chuẩn NĐ 30 (Page Setup).\n3.1.2. Bộ gõ Unikey (Unicode, Telex) & định dạng Font/Paragraph.\n3.1.3. Chèn, gộp ô, ẩn/hiện đường viền bảng (Table Normal / Table Grid) & in ấn.",
      trinhTu: "- B1: Khởi động Word, bật Unikey Unicode, thiết lập khổ A4 & lề chuẩn.\n- B2: Tạo bảng 2 cột không viền cho Quốc hiệu – Tiêu ngữ.\n- B3: Nhập nội dung, định dạng Times New Roman cỡ 13–14, giãn dòng 1.15–1.3.\n- B4: Chèn bảng dữ liệu, căn giữa tiêu đề và đánh số trang.\n- B5: Kiểm tra Print Preview, lưu file đúng quy chuẩn tên tệp và in thử.",
      saiHongSummary: "- Gõ tiếng Việt bị lỗi font do chọn nhầm bảng mã TCVN3/VNI-Windows.\n- Dùng nhiều dấu cách (Space) thay vì Tab hoặc Bảng không viền nên bị xô lệch khi in.\n- Quên đặt khổ giấy A4 (để mặc định Letter) làm tràn trang."
    },
    {
      match: ["bang tinh", "excel", "ham", "cong thuc"],
      mucTieuKienThuc: "- Trình bày được cấu trúc sổ tính Excel (Workbook, Sheet, Dòng, Cột, Ô địa chỉ tương đối/tuyệt đối $);\n- Nắm vững cú pháp và ứng dụng các hàm cơ bản: SUM, AVERAGE, MAX, MIN, COUNT, COUNTIF, IF, RANK trong quản lý danh sách và tính toán thực tế.",
      mucTieuKyNang: "- Thiết lập bảng tính chuẩn, định dạng số/tiền tệ VNĐ, viết đúng công thức không lỗi #VALUE!/#NAME?, lọc sắp xếp ABC và căn trang in vừa khít 1 trang ngang A4.",
      mucTieuThaiDo: "- Tư duy logic, chính xác trong nhập liệu và đối chiếu công thức trước khi in báo cáo.",
      thietBi: "- Giáo trình MĐ 03 (Bảng tính cơ bản), máy tính cài Microsoft Excel, bộ dữ liệu mẫu bảng lương/bảng điểm/danh sách hộ dân.",
      danNhap: "Tình huống thực tế: Tổng hợp danh sách 30 hộ dân nhận hỗ trợ và tính tổng tiền tự động mà không phải bấm máy tính cầm tay từng dòng.",
      lyThuyet: "3.1.1. Địa chỉ ô, kiểu dữ liệu (số, chữ, ngày) & định dạng khung bảng.\n3.1.2. Nhóm hàm thống kê (SUM, AVERAGE, COUNTIF) và hàm điều kiện IF.\n3.1.3. Sắp xếp, lọc dữ liệu (Sort/Filter) & căn lề in (Fit All Columns on One Page).",
      trinhTu: "- B1: Tạo bảng dữ liệu, đặt font Times New Roman 12pt và tiêu đề bảng.\n- B2: Nhập dữ liệu chuẩn, định dạng dấu phân cách hàng nghìn.\n- B3: Lập công thức SUM, AVERAGE, IF, COUNTIF và sao chép công thức.\n- B4: Sắp xếp danh sách theo tên ABC và kiểm tra đối chiếu tổng.\n- B5: Căn trang in A4 ngang, xem Print Preview và lưu tệp .xlsx.",
      saiHongSummary: "- Nhập số kèm chữ (VD: '50.000đ') khiến hàm SUM không cộng được.\n- Quên cố định địa chỉ tuyệt đối ($) khi sao chép công thức.\n- In bị rớt cột sang trang 2 do chưa bật Fit All Columns on One Page."
    },
    {
      match: ["trinh chieu", "powerpoint", "slide"],
      mucTieuKienThuc: "- Trình bày được nguyên tắc thiết kế bài trình chiếu chuyên nghiệp (bố cục thoáng, tương phản màu, quy tắc 6×6) và cách chèn hình ảnh, sơ đồ SmartArt, hiệu ứng chuyển trang/hoạt ảnh vừa phải.",
      mucTieuKyNang: "- Thiết kế hoàn chỉnh bộ slide báo cáo 6–8 trang có Slide Master đồng nhất, biểu đồ trực quan và trình chiếu tự tin trên máy chiếu.",
      mucTieuThaiDo: "- Sáng tạo, thẩm mỹ, chọn lọc nội dung súc tích khi trình bày trước tập thể.",
      thietBi: "- Giáo trình MĐ 04 (Trình chiếu cơ bản), máy tính cài Microsoft PowerPoint, kho hình ảnh minh họa, máy chiếu.",
      danNhap: "Tình huống thực tế: So sánh một trang chiếu đầy chữ khó đọc với một trang chiếu trực quan có hình ảnh, sơ đồ rõ ý.",
      lyThuyet: "3.1.1. Nguyên tắc thiết kế Slide & sử dụng Slide Master.\n3.1.2. Chèn hình ảnh, bảng biểu, SmartArt và căn chỉnh bố cục.\n3.1.3. Hiệu ứng Transitions/Animations tiết chế & xuất PDF/trình chiếu F5.",
      trinhTu: "- B1: Khởi tạo file trình chiếu, chọn tỉ lệ 16:9 và thiết lập Slide Master.\n- B2: Thiết kế Slide bìa và Slide mục lục.\n- B3: Trình bày nội dung ngắn gọn kèm hình ảnh/SmartArt.\n- B4: Gắn chuyển trang nhẹ nhàng và kiểm tra cỡ chữ ≥20pt.\n- B5: Trình chiếu thử (F5), chỉnh lỗi và lưu tệp .pptx.",
      saiHongSummary: "- Dán nguyên đoạn văn dài lên slide khiến người xem không đọc kịp.\n- Lạm dụng quá nhiều hiệu ứng bay nhảy gây rối mắt.\n- Chữ màu nhạt trên nền sáng bị mờ khi chiếu lên màn chiếu."
    },
    {
      match: ["internet", "thu dien tu", "email", "dich vu cong", "trang dien tu"],
      mucTieuKienThuc: "- Trình bày được cách kết nối Internet an toàn, kỹ thuật tìm kiếm thông tin chính xác bằng từ khóa Google, nguyên tắc soạn gửi thư điện tử (To/CC/BCC, đính kèm tệp) và quy trình tra cứu/nộp hồ sơ trên Cổng Dịch vụ công Quốc gia.",
      mucTieuKyNang: "- Tìm kiếm, tải tài liệu chính thống, tạo và gửi Email đính kèm tệp đúng quy chuẩn, truy cập tra cứu thủ tục hành chính trực tuyến.",
      mucTieuThaiDo: "- Khai thác Internet có trách nhiệm, kiểm chứng nguồn tin chính thống và giao tiếp Email lịch sự.",
      thietBi: "- Giáo trình MĐ 05 (Internet cơ bản), máy tính có kết nối Internet, trình duyệt Chrome/Edge/Cốc Cốc, tài khoản Email mẫu.",
      danNhap: "Tình huống thực tế: Gửi hồ sơ công việc qua Email cho cơ quan cấp trên và tra cứu thủ tục hành chính tại nhà qua Cổng Dịch vụ công.",
      lyThuyet: "3.1.1. Trình duyệt web, thanh địa chỉ & kỹ thuật tìm kiếm bằng toán tử.\n3.1.2. Cấu trúc Email chuyên nghiệp (Tiêu đề, To/CC/BCC, chữ ký, đính kèm).\n3.1.3. Sử dụng Cổng Dịch vụ công & lưu trữ đám mây (Google Drive).",
      trinhTu: "- B1: Mở trình duyệt, kiểm tra kết nối và truy cập trang chính thống (.gov.vn / .edu.vn).\n- B2: Thực hành tìm kiếm tài liệu bằng dấu ngoặc kép và tải tệp an toàn.\n- B3: Đăng nhập Gmail, soạn thư đúng bố cục, đính kèm tệp và gửi.\n- B4: Tạo thư mục trên Google Drive, tải tệp lên và chia sẻ đúng quyền.\n- B5: Đăng xuất tài khoản khi dùng máy tính công cộng.",
      saiHongSummary: "- Gửi Email quên tiêu đề (Subject) hoặc quên tệp đính kèm.\n- Nhầm lẫn giữa tải tài liệu thật và bấm nút quảng cáo giả mạo.\n- Quên đăng xuất Gmail trên máy tính phòng thực hành."
    }
  ];

  // Phân tích nguồn tài liệu đã nạp kiểu NotebookLM: tìm đúng đoạn giáo trình khớp tên bài + trích ngày/giờ từ PPCT
  // =========================================================================
  // BỘ CHUẨN HÓA KÝ TỰ VĂN BẢN CHUẨN TIẾNG VIỆT (NFC, LOẠI BỎ KÝ TỰ RÁC `|`, `.docx/.xlsx`, LỖI DẤU CÂU `:;` / `.;` / `;;` — v3.9.10)
  // =========================================================================
  function sanitizePlainText(str) {
    let s = String(str === null || str === undefined ? "" : str);
    if (s.normalize) s = s.normalize("NFC");
    s = s
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/<[^>]+>/g, " ")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g, " ")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*#{1,6}\s+/gm, "")
      .replace(/\s+([,.;:?!])/g, "$1")
      .replace(/([,;:])([^\s\d/.,;:])/g, "$1 $2")
      .replace(/:\s*;/g, ";")
      .replace(/\.\s*;/g, ";")
      .replace(/;\s*;/g, ";")
      .replace(/,\s*;/g, ";")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
    return s;
  }

  function excelSerialToVN(val) {
    const n = Number(val);
    if (!isFinite(n) || n < 35000 || n > 65000) return "";
    const dt = new Date(Math.round((n - 25569) * 86400 * 1000));
    if (isNaN(dt.getTime())) return "";
    return `${String(dt.getUTCDate()).padStart(2, "0")}/${String(dt.getUTCMonth() + 1).padStart(2, "0")}/${dt.getUTCFullYear()}`;
  }

  function extractDateFromStr(str) {
    const s = String(str || "");
    const mVn = s.match(/(\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?(?:\s*[-–đến]+\s*\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?)?)/i);
    if (mVn) {
      const cand = mVn[1].trim();
      // Tránh bắt nhầm phân số giờ hoặc năm kiểu 1-2
      if (/\d{1,2}[\/\-]\d{1,2}/.test(cand)) return cand;
    }
    const mIso = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (mIso) return `${mIso[3]}/${mIso[2]}/${mIso[1]}`;
    const mSer = s.match(/\b(4[4-9]\d{3}|5\d{4})\b/);
    if (mSer) return excelSerialToVN(mSer[1]);
    return "";
  }

  function formatLessonDateRange(rawDate, defaultYear = "2026") {
    const s = sanitizePlainText(rawDate || "").replace(/^t[uừ]\s*ng[aà]y\s*/i, "").trim();
    if (!s || /theo\s*(ppct|tkb|k[eế]\s*ho[aạ]ch)/i.test(s) || !/\d/.test(s)) {
      return `từ ngày ....../....../${defaultYear} đến ngày ....../....../${defaultYear}`;
    }
    // Chuẩn hóa khoảng ngày dạng `10/07 - 12/07` hoặc `10/07/2026 - 12/07/2026`
    const mRange = s.match(/^(\d{1,2}[\/\-]\d{1,2})(?:[\/\-](\d{2,4}))?\s*[-–đến]+\s*(\d{1,2}[\/\-]\d{1,2})(?:[\/\-](\d{2,4}))?$/i);
    if (mRange) {
      const y1 = mRange[2] ? (mRange[2].length === 2 ? "20" + mRange[2] : mRange[2]) : defaultYear;
      const y2 = mRange[4] ? (mRange[4].length === 2 ? "20" + mRange[4] : mRange[4]) : y1;
      const d1 = mRange[1].replace("-", "/");
      const d2 = mRange[3].replace("-", "/");
      if (d1 === d2 && y1 === y2) return `ngày ${d1}/${y1}`;
      return `từ ngày ${d1}/${y1} đến ngày ${d2}/${y2}`;
    }
    const mSingle = s.match(/^(\d{1,2}[\/\-]\d{1,2})(?:[\/\-](\d{2,4}))?$/);
    if (mSingle) {
      const yy = mSingle[2] ? (mSingle[2].length === 2 ? "20" + mSingle[2] : mSingle[2]) : defaultYear;
      return `từ ngày ${mSingle[1].replace("-", "/")}/${yy}`;
    }
    // Nếu chuỗi đã có năm 4 chữ số (VD 2026) -> không nối thêm `/2026`
    if (/20\d{2}/.test(s)) return `từ ngày ${s}`;
    return `từ ngày ${s}/${defaultYear}`;
  }

  // Bóc sạch TÊN BÀI HỌC từ dòng Excel/PPCT có dấu `|` (tuyệt đối không để sót `| My | 2 | 1` hay `6 | sáng |`!)
  function cleanLessonTitle(rawLine) {
    let s = sanitizePlainText(rawLine || "");
    if (!s) return "";
    if (s.includes("|")) {
      const cells = s.split("|").map(c => sanitizePlainText(c)).filter(Boolean);
      const lessonCell = cells.find(c =>
        /^(?:b[aà]i\s*\d+|ch[uư][oơ]ng\s*\d+|ch[uủ]\s*[đd][eề]\s*\d+|b[aà]i\s*ki[eể]m\s*tra|ki[eể]m\s*tra\s*[đd][iị]nh\s*k[yỳ]|ki[eể]m\s*tra\s*k[eế]t\s*th[uú]c|[oô]n(?:\s*t[aậ]p)?\s*(?:,|và|&)?\s*ki[eể]m\s*tra)/i.test(c)
      ) || cells.find(c => /(?:b[aà]i\s*\d+|ki[eể]m\s*tra)/i.test(c)) || cells.sort((a, b) => b.length - a.length)[0] || "";
      s = lessonCell;
    }
    s = s
      .replace(/^(?:m[oô]\s*[-–]?\s*[đd]un|md|mđ)\s*0?\d{1,2}\s*[-–:|.]?\s*/i, "")
      .replace(/^\d{1,2}\s*[-–.]\s*(?=b[aà]i\s*\d+)/i, "")
      .replace(/\|.*$/g, "")
      .replace(/\(\s*(?:tt|th|th[uự]c\s*h[aà]nh|lt[^)]*|th[^)]*|t[oổ]ng[^)]*)\s*\)/gi, "")
      .replace(/\(\s*$/g, "")
      .replace(/\s*[-–—]\s*\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?.*$/g, "")
      .replace(/[:;.,\-\s]+$/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    return s;
  }

  function cleanObjectiveClause(raw, isLast = false) {
    let s = sanitizePlainText(raw || "")
      .replace(/\|/g, ", ")
      .replace(/^[-•+*–—\s]+/, "")
      .replace(/[:;.,\s]+$/, "")
      .trim();
    if (!s) return "";
    return s + (isLast ? "." : ";");
  }

  function isMetaSyllabusHeading(line) {
    const nk = normKey(line);
    if (!nk || nk.length < 6) return true;
    return /^(?:[ivx]+\s*)?(?:noi dung mo dun|noi dung tong quat|phan bo thoi gian|muc tieu mo dun|muc tieu cua mo dun|dieu kien thuc hien|phuong phap danh gia|bang phan bo|thong tin chung|tai lieu tham khao|stt|so tt|thoi gian|ghi chu|tong cong)\b/.test(nk);
  }

  // Định dạng tên tài liệu tham khảo trang trọng — TUYỆT ĐỐI KHÔNG IN ĐUÔI `.docx`, `.xlsx`, `.pdf` VÀ TÊN FILE THÔ!
  function formatFormalSourceLabel(usedFiles, lop, moDun) {
    const tenNghe = sanitizePlainText((lop && lop.tenNgheVN) || "");
    const maLop = sanitizePlainText((lop && lop.maLop) || "");
    const hasTextbook = (usedFiles || []).some(f => !/(ke\s*hoach|ppct|phan\s*phoi|khgd|tien\s*do)/i.test(normKey(f)));
    const hasPpct = (usedFiles || []).some(f => /(ke\s*hoach|ppct|phan\s*phoi|khgd|tien\s*do)/i.test(normKey(f)));
    const parts = [];
    if (tenNghe) {
      parts.push(`Giáo trình nghề ${tenNghe} (${moDun})`);
    } else if (hasTextbook) {
      parts.push(`Giáo trình ${moDun} chuẩn năm 2026`);
    }
    if (hasPpct) {
      parts.push(maLop ? `Kế hoạch giảng dạy (PPCT) lớp ${maLop}` : `Kế hoạch giảng dạy (PPCT) môn học`);
    }
    if (!parts.length) return `Giáo trình ${moDun} và Phân phối chương trình chuẩn năm 2026`;
    return parts.join(" và ");
  }

  function cleanPlaceName(addr) {
    return sanitizePlainText(addr || "").replace(/\s+,/g, ",").replace(/,\s*,/g, ",").trim();
  }

  function extractSourcesForLesson(sources, moDun, tenBai) {
    const srcList = Array.isArray(sources) ? sources : [];
    const cleanTargetTen = cleanLessonTitle(tenBai);
    const lessonKey = normKey(cleanTargetTen);
    const modDigits = (String(moDun || "").match(/\d+/) || [""])[0];
    const lessonTokens = lessonKey.split(" ").filter(t => t.length >= 2 && !["bai", "chuong", "phan", "muc", "trong", "cua", "cac", "va", "cho", "theo", "su", "dung"].includes(t));

    let ppctInfo = { dates: "", prevLesson: "", rawHint: "" };
    const matchedChunks = [];
    const usedFiles = [];

    srcList.forEach(s => {
      const nameNorm = normKey(s.name);
      const rawText = String(s.text || "");
      if (!rawText.trim()) return;

      const isPpct = /(ke hoach|ppct|phan phoi|tien do|lich giang|khgd)/.test(nameNorm);
      if (isPpct) {
        // Dùng bộ parse PPCT chuẩn để lấy ĐÚNG bài liền trước & ngày thực hiện sạch 100%!
        const parsedList = parsePpctLessonsFromText(rawText, "");
        if (parsedList.length) {
          let bestI = -1, bestScore = 0;
          parsedList.forEach((pItem, idx) => {
            const pk = normKey(pItem.ten);
            let sc = 0;
            if (lessonKey && (pk === lessonKey || pk.includes(lessonKey) || lessonKey.includes(pk))) sc += 50;
            lessonTokens.forEach(tok => { if (pk.includes(tok)) sc += 5; });
            if (sc > bestScore) { bestScore = sc; bestI = idx; }
          });
          if (bestI >= 0 && bestScore >= 5) {
            const matchedItem = parsedList[bestI];
            if (matchedItem.ngay && matchedItem.ngay !== "Theo PPCT") ppctInfo.dates = matchedItem.ngay;
            if (bestI > 0) ppctInfo.prevLesson = cleanLessonTitle(parsedList[bestI - 1].ten);
            else ppctInfo.prevLesson = "Không có";
            ppctInfo.rawHint = `${matchedItem.ma} - ${matchedItem.ten} (LT: ${matchedItem.lt}h, TH: ${matchedItem.th}h, Ngày: ${matchedItem.ngay})`;
            usedFiles.push(s.name);
          }
        }
        return;
      }

      const modBonus = (modDigits && new RegExp(`(md|modun|m[oô]\\s*dun)\\s*0?${Number(modDigits)}`, "i").test(s.name)) ? 6 : 0;
      const step = 900, winSize = 1800;
      let bestPos = -1, bestScore = 0;
      for (let pos = 0; pos < rawText.length; pos += step) {
        const slice = rawText.slice(pos, pos + winSize);
        const nk = normKey(slice);
        let score = modBonus;
        if (lessonKey && nk.includes(lessonKey)) score += 30;
        lessonTokens.forEach(tok => { if (nk.includes(tok)) score += 3; });
        if (score > bestScore) { bestScore = score; bestPos = pos; }
      }
      if (bestPos >= 0 && bestScore > modBonus) {
        const start = Math.max(0, bestPos - 400);
        const snippet = rawText.slice(start, start + 6500).trim();
        matchedChunks.push({ name: s.name, score: bestScore, snippet });
        usedFiles.push(s.name);
      }
    });

    matchedChunks.sort((a, b) => b.score - a.score);
    const combinedContext = matchedChunks.slice(0, 3).map(c => `=== NGUỒN GIÁO TRÌNH: ${c.name} ===\n${c.snippet}`).join("\n\n");

    const headings = [];
    const bullets = [];
    const primaryText = matchedChunks[0] ? matchedChunks[0].snippet : "";
    if (primaryText) {
      primaryText.split(/\r?\n+/).map(x => sanitizePlainText(x)).filter(Boolean).forEach(line => {
        if (line.includes("|") || isMetaSyllabusHeading(line)) return;
        // Bỏ qua nếu trùng tên bài học khác (tránh kéo "Bài 1: SƠ LƯỢC..." vào mục tiêu của Bài 2!)
        const mOtherBai = line.match(/^b[aà]i\s*(\d+)\b/i);
        const mCurBai = cleanTargetTen.match(/^b[aà]i\s*(\d+)\b/i);
        if (mOtherBai && mCurBai && mOtherBai[1] !== mCurBai[1]) return;

        if (line.length >= 8 && line.length <= 130 && /^(\d+(\.\d+)+|bước\s*\d+|[a-z]\)|[IVX]+\.)/i.test(line)) {
          const cleanH = line.replace(/[:;.,\s]+$/, "").trim();
          if (cleanH.length >= 8 && !isMetaSyllabusHeading(cleanH) && headings.length < 8 && !headings.includes(cleanH)) {
            headings.push(cleanH);
          }
        } else if (line.length >= 22 && line.length <= 240 && /^[-•+*]/.test(line)) {
          const cleanB = line.replace(/^[-•+*]\s*/, "").replace(/[:;.,\s]+$/, "").trim();
          if (cleanB.length >= 16 && bullets.length < 10 && !bullets.includes(cleanB)) {
            bullets.push(cleanB);
          }
        }
      });
    }

    return {
      ppctInfo,
      usedFiles: Array.from(new Set(usedFiles)),
      combinedContext: (ppctInfo.rawHint ? `=== TRÍCH PPCT / KẾ HOẠCH GIẢNG DẠY ===\n${ppctInfo.rawHint}\n\n` : "") + combinedContext,
      headings,
      bullets
    };
  }

  function findBuiltinBlueprint(tenBai, moDun) {
    const hay = normKey(`${tenBai} ${moDun}`);
    return BUILTIN_CNTT_BLUEPRINTS.find(bp => bp.match.some(kw => hay.includes(kw))) || null;
  }

  function synthesizeDeepLessonPlanOffline(opts) {
    const {
      lop, settings, sources, moDun, so, lt, th, ngay, formType, includeCover, prevBaiFromCatalog
    } = opts;
    const tenBai = cleanLessonTitle(opts.tenBai || "") || sanitizePlainText(opts.tenBai || "Bài học");
    const tongGio = Math.max(1, Number(lt || 0) + Number(th || 0));
    const onDinhMin = formType === "kiem_tra" ? 5 : 10;
    const totalMin = tongGio * 60;
    const workMin = Math.max(30, totalMin - onDinhMin);
    const m1 = Math.max(10, Math.min(30, Math.round(workMin * 0.045)));
    const m2 = Math.max(15, Math.min(45, Math.round(workMin * 0.065)));
    const m4 = Math.max(15, Math.min(45, Math.round(workMin * 0.065)));
    const m5 = Math.max(10, Math.min(20, Math.round(workMin * 0.03)));
    const m3 = Math.max(30, workMin - m1 - m2 - m4 - m5);
    const ltRatio = lt > 0 ? Math.min(0.45, Math.max(0.14, lt / tongGio * 0.5)) : 0.14;
    const m31 = Math.max(15, Math.round(m3 * ltRatio));
    const thPool = Math.max(20, m3 - m31);
    const m32 = Math.max(15, Math.round(thPool * 0.35));
    const m33 = Math.max(10, Math.round(thPool * 0.10));
    const m35 = Math.max(10, Math.round(thPool * 0.11));
    const m34 = Math.max(15, thPool - m32 - m33 - m35);

    const extracted = extractSourcesForLesson(sources, moDun, tenBai);
    const bp = findBuiltinBlueprint(tenBai, moDun);
    const siSo = (lop && lop.siSo) ? lop.siSo : 25;
    const diaDiem = cleanPlaceName((lop && lop.diaDiem) || (settings && settings.tenDonVi) || "Trung tâm GDNN-GDTX Hoài Ân");
    const maLop = sanitizePlainText((lop && lop.maLop) || "LOP.26");
    const srcLabel = formatFormalSourceLabel(extracted.usedFiles, lop, moDun);

    const cleanPrevRaw = cleanLessonTitle(extracted.ppctInfo.prevLesson || prevBaiFromCatalog || "");
    const baiHocTruoc = (cleanPrevRaw && normKey(cleanPrevRaw) !== normKey(tenBai))
      ? cleanPrevRaw
      : (/^0?1$/.test(String(so).trim()) ? "Không có" : "Bài học liền trước theo PPCT");

    const rawDatePick = extracted.ppctInfo.dates || ngay || "";
    const ngayThucHien = formatLessonDateRange(rawDatePick, "2026");

    const hLines = extracted.headings.slice(0, 5);
    const bLines = extracted.bullets.slice(0, 6);

    const mucTieuKienThuc = bp ? bp.mucTieuKienThuc : (
      hLines.length
        ? hLines.map((h, i) => `- ${cleanObjectiveClause("Trình bày và giải thích được nội dung: " + h, i === hLines.length - 1)}`).join("\n")
        : `- Trình bày được các khái niệm, nguyên lý và quy trình kỹ thuật cốt lõi của ${tenBai} theo ${srcLabel};\n- Nhận diện được các sai hỏng thường gặp, nguyên nhân và biện pháp phòng ngừa, khắc phục trong thực tế.`
    );
    const mucTieuKyNang = bp ? bp.mucTieuKyNang : (
      bLines.length
        ? bLines.slice(0, 3).map((b, i, arr) => `- ${cleanObjectiveClause("Thực hiện đúng quy trình kỹ thuật: " + b, i === arr.length - 1)}`).join("\n")
        : `- Thực hiện thành thạo quy trình thực hành 5 bước của ${tenBai} đúng yêu cầu kỹ thuật và thời gian quy định;\n- Kiểm tra, tự đánh giá sản phẩm và xử lý được lỗi phát sinh tại vị trí thực hành.`
    );
    const mucTieuThaiDo = bp ? bp.mucTieuThaiDo : "- Có thái độ học tập nghiêm túc, tích cực hợp tác nhóm và chủ động tự học;\n- Chấp hành nghiêm quy định an toàn lao động, bảo vệ thiết bị và vệ sinh công nghiệp tại nơi thực hành.";
    const thietBi = bp ? bp.thietBi : `- Hồ sơ giảng dạy & học liệu: Giáo án tích hợp, ${srcLabel}, bài trình chiếu Slide, Bảng quy trình 5 bước, Phiếu hướng dẫn thực hành, Bảng sai hỏng, Phiếu đánh giá 10 điểm, Phiếu học tập trắc nghiệm.\n- Thiết bị, dụng cụ & vật tư: Trang thiết bị thực hành nghề ${lop ? sanitizePlainText(lop.tenNgheVN) : ""}, bảng, máy chiếu, dụng cụ bảo hộ lao động.`;
    const hinhThuc = formType === "kiem_tra"
      ? `- Tổ chức kiểm tra thực hành / tích hợp độc lập cho ${siSo} học viên lớp ${maLop} tại ${diaDiem} theo đề đã được Ban Giám đốc phê duyệt.`
      : `- Phần dẫn nhập, giới thiệu chủ đề, kết thúc vấn đề và hướng dẫn tự học: Tổ chức dạy học tập trung cả lớp.\n- Phần giải quyết vấn đề: Lý thuyết liên quan, thao tác mẫu và phân tích sai hỏng tổ chức tập trung cả lớp (${siSo} học viên); thực hành luyện tập cá nhân theo nhóm tại ${diaDiem}; đánh giá sản phẩm kết hợp giáo viên chấm trực tiếp và học viên tự đánh giá/đánh giá chéo.`;
    const onDinhNotes = `- Chào hỏi học viên, tạo không khí học tập nghiêm túc, thân thiện.\n- Kiểm tra sĩ số lớp ${maLop} (${siSo} học viên), nề nếp, tác phong học tập.\n- Kiểm tra điều kiện an toàn lao động, vệ sinh phòng thực hành tại ${diaDiem} (nguồn điện, thiết bị, ánh sáng, thông gió).`;

    const lyThuyetChiTiet = bp ? bp.lyThuyet : (
      hLines.length
        ? hLines.map((h, i) => `3.1.${i + 1}. ${cleanObjectiveClause(h, true)}`).join("\n") + (bLines.length ? "\n- Trọng tâm trích từ giáo trình: " + bLines.slice(0, 3).map((x, idx, arr) => cleanObjectiveClause(x, idx === arr.length - 1)).join(" ") : "")
        : `3.1.1. Kiến thức cơ sở và yêu cầu kỹ thuật của ${tenBai}.\n3.1.2. Quy trình thao tác chuẩn 5 bước và quy định an toàn.\n3.1.3. Tiêu chí kiểm tra, nghiệm thu chất lượng sản phẩm.`
    );
    const trinhTuChiTiet = bp ? bp.trinhTu : (
      `- Thao tác mẫu chi tiết 5 bước tại ${diaDiem}:\n` +
      `  + B1: Chuẩn bị thiết bị, kiểm tra an toàn khu vực thực hành.\n` +
      `  + B2: Khởi động, thiết lập thông số ban đầu theo hướng dẫn giáo trình.\n` +
      `  + B3: Thực hiện thao tác kỹ thuật trọng tâm của ${tenBai}.\n` +
      `  + B4: Kiểm tra chéo, hiệu chỉnh thông số và xử lý lỗi phát sinh.\n` +
      `  + B5: Hoàn thiện sản phẩm, tắt thiết bị an toàn và vệ sinh vị trí.\n` +
      `- Thực hành lần 1: Học viên làm thử có hướng dẫn.`
    );
    const saiHongChiTiet = bp ? bp.saiHongSummary : `- Bỏ qua bước kiểm tra an toàn thiết bị trước khi vận hành.\n- Thao tác sai trình tự kỹ thuật dẫn đến sản phẩm không đạt chuẩn.\n- Không lưu/kiểm tra lại kết quả trước khi bàn giao.\n(Chi tiết tại Phụ lục 2)`;

    const phuLuc1 = (bp && bp.phuLuc1) ? JSON.parse(JSON.stringify(bp.phuLuc1)) : [
      { tt: "1", buoc: "Bước 1: Chuẩn bị thiết bị, học liệu và kiểm tra an toàn", pp: `- Kiểm tra nguồn điện, thiết bị và vật tư phục vụ ${tenBai}.\n- Bố trí vị trí thực hành gọn gàng, đúng tư thế an toàn.`, tb: "Thiết bị thực hành, tài liệu hướng dẫn, nguồn điện ổn định.", luuY: "Tuyệt đối không vận hành khi thiết bị chưa đảm bảo an toàn." },
      { tt: "2", buoc: "Bước 2: Thiết lập cấu hình / môi trường thực hành ban đầu", pp: bLines[0] ? `- Thực hiện: ${cleanObjectiveClause(bLines[0], true)}\n- Kiểm tra đúng thông số theo yêu cầu bài học.` : `- Khởi động thiết bị và thiết lập đúng thông số ban đầu cho ${tenBai}.`, tb: "Thiết bị chuyên dùng, tài liệu hướng dẫn bài học.", luuY: "Đối chiếu đúng thông số chuẩn theo giáo trình." },
      { tt: "3", buoc: `Bước 3: Thực hiện nội dung kỹ thuật trọng tâm (${tenBai})`, pp: bLines[1] ? `- Thao tác chi tiết: ${cleanObjectiveClause(bLines[1], true)}${bLines[2] ? "\n- " + cleanObjectiveClause(bLines[2], true) : ""}` : `- Thực hiện tuần tự các thao tác chính của ${tenBai} theo mẫu giáo viên đã hướng dẫn.`, tb: "Trang thiết bị thực hành, phiếu mẫu bài tập.", luuY: "Thực hiện chậm, chính xác từng bước, không bỏ sót thao tác." },
      { tt: "4", buoc: "Bước 4: Kiểm tra, đối chiếu và khắc phục sai hỏng", pp: "- Tự rà soát sản phẩm theo tiêu chuẩn kỹ thuật.\n- Phát hiện lỗi sai và điều chỉnh kịp thời theo Bảng sai hỏng (Phụ lục 2).", tb: "Bảng tiêu chí kiểm tra (Phụ lục 3), Bảng sai hỏng (Phụ lục 2).", luuY: "Kiểm tra đầy đủ độ chính xác và tính thẩm mỹ sản phẩm." },
      { tt: "5", buoc: "Bước 5: Hoàn thiện kết quả, tắt thiết bị đúng quy trình và vệ sinh", pp: "- Lưu/nộp sản phẩm đúng quy định.\n- Tắt máy/thiết bị đúng quy trình và vệ sinh sạch sẽ vị trí thực hành.", tb: "Dụng cụ vệ sinh, sổ ghi nhận bàn giao thiết bị.", luuY: "Không ngắt nguồn đột ngột gây hỏng thiết bị." }
    ];

    const phuLuc2 = (bp && bp.phuLuc2) ? JSON.parse(JSON.stringify(bp.phuLuc2)) : [
      { tt: "1", loi: "Chuẩn bị thiếu dụng cụ hoặc bỏ qua bước kiểm tra an toàn ban đầu.", nn: "Học viên nóng vội thực hành ngay, chưa kiểm tra nguồn điện và thiết bị.", kp: "Yêu cầu thực hiện đầy đủ Bước 1 trước khi thao tác; giáo viên kiểm tra xác nhận." },
      { tt: "2", loi: `Thiết lập sai thông số kỹ thuật ban đầu của ${tenBai}.`, nn: "Chưa đọc kỹ Phiếu hướng dẫn thực hành và mẫu quy trình.", kp: "Đối chiếu từng thông số với Phiếu hướng dẫn (Phụ lục 1) trước khi chuyển bước." },
      { tt: "3", loi: "Thao tác không đúng trình tự làm kết quả bị lỗi hoặc lệch chuẩn.", nn: "Ghi nhớ chưa chắc phần lý thuyết liên quan và thao tác mẫu.", kp: "Giáo viên thao tác mẫu lại đoạn khó, hướng dẫn học viên chỉnh sửa từng bước." },
      { tt: "4", loi: "Chưa kiểm tra hoàn thiện sản phẩm trước khi nộp đánh giá.", nn: "Chưa có thói quen tự đối chiếu theo tiêu chuẩn Rubric 10 điểm.", kp: "Hướng dẫn học viên tự kiểm tra chéo theo Phụ lục 3 trước khi báo cáo." },
      { tt: "5", loi: "Tắt thiết bị đột ngột và chưa thu dọn vệ sinh khu vực thực hành.", nn: "Thói quen làm việc thiếu tác phong công nghiệp.", kp: "Nhắc nhở, chấm điểm thái độ 1,0 điểm và kiểm tra bàn giao cuối buổi." }
    ];

    const phuLuc3 = (bp && bp.phuLuc3) ? JSON.parse(JSON.stringify(bp.phuLuc3)) : [
      { tt: "1", nd: "Bước 1: Chuẩn bị thiết bị, kiểm tra an toàn và bố trí vị trí thực hành đạt chuẩn", diem: "1,0" },
      { tt: "2", nd: "Bước 2: Thiết lập đúng thông số ban đầu theo yêu cầu bài học", diem: "1,0" },
      { tt: "3", nd: `Bước 3: Thực hiện thành thạo thao tác trọng tâm của ${tenBai}`, diem: "2,0" },
      { tt: "4", nd: "Bước 4: Kiểm tra, hoàn thiện sản phẩm đạt tiêu chuẩn kỹ thuật", diem: "1,0" },
      { tt: "5", nd: "Bước 5: Hoàn thiện, tắt thiết bị đúng quy trình và vệ sinh vị trí", diem: "1,0" },
      { tt: "6", nd: "Xác định và khắc phục được các sai hỏng thường gặp", diem: "1,0" }
    ];

    const phuLuc4 = (bp && bp.phuLuc4) ? JSON.parse(JSON.stringify(bp.phuLuc4)) : [
      { muc: "Nhận biết", q: `Nội dung trọng tâm hàng đầu cần nắm vững trong ${tenBai} là gì?`, a: "Bỏ qua phần lý thuyết cơ sở", b: "Nắm chắc khái niệm, nguyên lý và quy trình kỹ thuật chuẩn của bài học", c: "Thao tác tùy ý không theo quy trình", d: "Chỉ làm theo cảm tính", ans: "B" },
      { muc: "Thông hiểu", q: `Trong quá trình thực hành ${tenBai}, bước kiểm tra an toàn và chuẩn bị thiết bị được thực hiện ở thời điểm nào?`, a: "Sau khi đã kết thúc buổi học", b: "Chỉ làm khi thiết bị bị hỏng", c: "Ngay ở Bước 1 trước khi khởi động và thao tác kỹ thuật", d: "Không cần thực hiện", ans: "C" },
      { muc: "Vận dụng", q: `Khi phát hiện sai hỏng hoặc kết quả chưa đạt chuẩn trong lúc thực hành ${tenBai}, học viên cần xử lý thế nào?`, a: "Dừng lại, đối chiếu Bảng sai hỏng (Phụ lục 2) để xác định nguyên nhân và khắc phục đúng kỹ thuật", b: "Giấu lỗi và nộp bài ngay", c: "Tắt ngang nguồn điện", d: "Bỏ qua chuyển sang bài khác", ans: "A" },
      { muc: "Vận dụng thực tiễn", q: "Để hoàn thành sản phẩm đạt điểm tối đa (10,0 điểm) và bảo đảm an toàn tại phòng thực hành, người học cần kết hợp yếu tố nào?", a: "Chỉ cần làm nhanh nhất có thể", b: "Đúng quy trình 5 bước, nắm vững kiến thức, đảm bảo an toàn thiết bị và đúng thời gian quy định", c: "Chỉ trả lời trắc nghiệm không cần thực hành", d: "Nhờ người khác làm thay", ans: "B" }
    ];

    const buocLenLop = formType === "kiem_tra" ? [
      { tt: "1", noiDung: "Dẫn nhập & Giới thiệu chủ đề", gv: "Nêu mục đích, yêu cầu và phạm vi đánh giá bài kiểm tra.", hs: "Lắng nghe, nhận đề kiểm tra.", phut: 2 },
      { tt: "2", noiDung: "Phổ biến quy chế kiểm tra", gv: "Phổ biến quy chế, thời gian làm bài và tiêu chí chấm Rubric 10 điểm.", hs: "Điền đầy đủ Họ tên, SBD, kiểm tra thiết bị.", phut: 3 },
      { tt: "3", noiDung: "Học viên làm bài kiểm tra", gv: "Giám sát phòng thi nghiêm túc, theo dõi thao tác kỹ năng và an toàn thiết bị.", hs: "Độc lập thực hiện bài kiểm tra theo yêu cầu đề.", phut: Math.max(40, workMin - 15) },
      { tt: "4", noiDung: "Thu bài và nhận xét", gv: "Nghiệm thu sản phẩm, thu bài và nhận xét đánh giá chung.", hs: "Nộp bài, ký xác nhận danh sách nộp bài.", phut: 8 },
      { tt: "5", noiDung: "Hướng dẫn tự học", gv: "Dặn dò ôn tập và chuẩn bị nội dung mô-đun/bài tiếp theo.", hs: "Ghi chép, tắt thiết bị đúng quy trình.", phut: 2 }
    ] : [
      { tt: "1", tieuDe: "Dẫn nhập", chiTietNoiDung: bp ? bp.danNhap : `Tình huống thực tế gắn với nhu cầu ứng dụng ${tenBai} tại địa phương và phòng thực hành ${diaDiem}.`, gv: (bp && bp.danNhapGV) ? bp.danNhapGV : "- Trình chiếu slide tình huống thực tế.\n- Đặt câu hỏi phát vấn gợi mở.\n- Tổng hợp ý kiến, dẫn dắt vào bài học.", hs: "- Quan sát slide tình huống.\n- Suy nghĩ và trả lời câu hỏi gợi mở.\n- Xác định nhiệm vụ bài học.", phut: m1 },
      { tt: "2", tieuDe: "Giới thiệu chủ đề", chiTietNoiDung: `a. Tên bài học: ${tenBai}.\nb. Mục tiêu bài học: Kiến thức – Kỹ năng – Năng lực tự chủ và trách nhiệm.\nc. Nội dung trọng tâm: Theo cấu trúc ${srcLabel}.`, gv: "- Ghi tên bài học lên bảng / chiếu slide tiêu đề.\n- Trình chiếu và phân tích mục tiêu cần đạt.\n- Giới thiệu cấu trúc bài học và phát Bảng quy trình thực hành 5 bước.", hs: "- Ghi tên bài học vào vở.\n- Lắng nghe, ghi chép mục tiêu và yêu cầu kỹ thuật.\n- Tiếp nhận Bảng quy trình 5 bước.", phut: m2 },
      { tt: "3", tieuDe: "Giải quyết vấn đề", chiTietNoiDung: `Tích hợp kiến thức chuyên môn với kỹ năng thực hành ${tenBai} tại ${diaDiem}.`, gv: "- Tổ chức dạy học lý thuyết tập trung và chia nhóm thực hành theo quy trình 5 bước.", hs: "- Tập trung theo dõi, ghi chép và thực hành cá nhân theo phân công.", phut: m3 },
      { tt: "3.1", tieuDe: "Lý thuyết liên quan", chiTietNoiDung: lyThuyetChiTiet, gv: "- Diễn giải ngắn gọn, trực quan các khái niệm và quy trình chuẩn.\n- Trình chiếu sơ đồ minh họa và đặt câu hỏi phát vấn kiểm tra nhanh.\n- Hướng dẫn đối chiếu Bảng quy trình thực hành 5 bước.", hs: "- Quan sát slide, lắng nghe, trả lời câu hỏi phát vấn.\n- Ghi chép kiến thức cốt lõi.\n- Ghi nhớ trình tự 5 bước thực hành.", phut: m31 },
      { tt: "3.2", tieuDe: "Trình tự thực hiện (Thao tác mẫu & Thực hành lần 1)", chiTietNoiDung: trinhTuChiTiet, gv: "- Chiếu slide hướng dẫn kèm thao tác mẫu chậm, rõ từng bước trên thiết bị mẫu.\n- Nhấn mạnh điểm khó, yêu cầu an toàn kỹ thuật.\n- Mời đại diện học viên thao tác thử và hướng dẫn cả lớp thực hành lần 1; kịp thời uốn nắn sai sót.", hs: "- Quan sát giáo viên làm mẫu và ghi chú các điểm kỹ thuật cần lưu ý.\n- Đại diện học viên thao tác thử.\n- Thực hành lần 1 theo từng bước và tiếp thu góp ý.", phut: m32 },
      { tt: "3.3", tieuDe: "Sai hỏng thường gặp, nguyên nhân và biện pháp khắc phục", chiTietNoiDung: saiHongChiTiet, gv: "- Trình chiếu tình huống lỗi thực tế, yêu cầu học viên nhận xét và phát hiện sai hỏng.\n- Gọi học viên phân tích nguyên nhân và đề xuất cách khắc phục.\n- Chốt kiến thức bằng Bảng sai hỏng thường gặp (Phụ lục 2).", hs: "- Quan sát tình huống lỗi, thảo luận và nêu sai hỏng.\n- Phân tích nguyên nhân và đề xuất biện pháp khắc phục.\n- Đối chiếu Phụ lục 2 và ghi chép.", phut: m33 },
      { tt: "3.4", tieuDe: "Thực hành (Thực hành lần 2 hoàn thiện sản phẩm)", chiTietNoiDung: `Nhiệm vụ: Thực hành hoàn thiện quy trình 5 bước của ${tenBai} tại ${diaDiem}.\n- Yêu cầu hoàn thiện đúng quy trình, đúng thời gian, đảm bảo an toàn thiết bị.\n(Chi tiết tại Phụ lục 1)`, gv: "- Phát Phiếu hướng dẫn thực hành (Phụ lục 1), giao nhiệm vụ và phân công vị trí thực hành.\n- Bao quát lớp, quan sát thao tác từng học viên, kịp thời uốn nắn lỗi kỹ thuật.\n- Nhắc nhở tiến độ thời gian và an toàn thiết bị.", hs: "- Nhận phiếu, về đúng vị trí được phân công.\n- Bám sát quy trình 5 bước thực hành độc lập lần 2.\n- Tự kiểm tra, chỉnh sửa và hoàn thiện thao tác.", phut: m34 },
      { tt: "3.5", tieuDe: "Đánh giá sản phẩm của người học", chiTietNoiDung: "Kiểm tra trực tiếp sản phẩm thực hành, thao tác kỹ thuật và công tác tắt thiết bị/vệ sinh vị trí.\n(Chi tiết tại Phụ lục 3)", gv: "- Chọn đánh giá mẫu 01 bài thực hành tiêu biểu trước lớp theo tiêu chí Phụ lục 3.\n- Tổ chức cho học viên tự đánh giá và đánh giá chéo.\n- Giáo viên chấm điểm, nhận xét thao tác kỹ năng và ý thức an toàn.", hs: "- Báo cáo kết quả thực hành đúng thời gian quy định.\n- Quan sát đánh giá mẫu và tự đánh giá bài làm của mình.\n- Lắng nghe nhận xét của giáo viên và rút kinh nghiệm.", phut: m35 },
      { tt: "4", tieuDe: "Kết thúc vấn đề", chiTietNoiDung: "a. Củng cố kiến thức: Hệ thống hóa kiến thức trọng tâm qua Phiếu kiểm tra trắc nghiệm 04 câu (Phụ lục 4).\nb. Củng cố kỹ năng rèn luyện: Nhận xét kết quả rèn luyện, lưu ý các sai hỏng thường gặp và vệ sinh phòng thực hành.", gv: "- Phát Phiếu trắc nghiệm (Phụ lục 4); tổ chức làm nhanh và công bố đáp án, chấm điểm phần kiến thức.\n- Nhận xét chung tinh thần, thái độ, kỹ năng thực hành của lớp.\n- Nhắc tắt thiết bị đúng quy trình, ngắt nguồn điện, dọn gọn vị trí và thông báo nội dung buổi học kế tiếp.", hs: "- Nhận phiếu, hoàn thành 04 câu trắc nghiệm và đối chiếu đáp án.\n- Lắng nghe nhận xét, ghi nhớ điểm lưu ý.\n- Tắt thiết bị đúng quy trình, thu dọn vị trí học tập.", phut: m4 },
      { tt: "5", tieuDe: "Hướng dẫn tự học", chiTietNoiDung: `- Tài liệu tham khảo: ${srcLabel} và Thông tư 79/2026/TT-BGDĐT.\n- Bài tập về nhà: Tự rèn luyện lại quy trình thực hành 5 bước của ${tenBai} và đọc trước bài học kế tiếp theo PPCT.`, gv: "- Cung cấp tài liệu tham khảo chính thống.\n- Giao nhiệm vụ tự thực hành và yêu cầu đọc trước bài kế tiếp.", hs: "- Lắng nghe, ghi chép tài liệu và nhiệm vụ tự học.\n- Chủ động luyện tập thêm và chuẩn bị bài mới.", phut: m5 }
    ];

    return {
      id: "GA-" + Date.now(),
      lopId: lop ? lop.id : "",
      ngheId: lop ? lop.ngheId : "cntt_co_ban",
      moDun,
      soGiaoAn: so,
      loai: formType,
      includeCover: !!includeCover,
      tenBai,
      baiHocTruoc,
      thoiLuongGio: tongGio,
      gioLT: Number(lt || 0),
      gioTH: Number(th || 0),
      ngayThucHien,
      ngaySoan: new Date().toISOString().slice(0, 10),
      giaoVien: settings.giaoVienMacDinh || "Huỳnh Khánh Nhi",
      toTruong: settings.toTruongChuyenMon || "Nguyễn Dạ Quế Minh",
      mucTieuKienThuc,
      mucTieuKyNang,
      mucTieuThaiDo,
      thietBi,
      hinhThuc,
      onDinhNotes,
      thoiGianOnDinh: onDinhMin,
      bangThietBi: [
        { stt: "01", ten: `Trang thiết bị thực hành nghề ${lop ? sanitizePlainText(lop.tenNgheVN) : "đào tạo"}`, dvt: "Bộ", sl: String(siSo), ghiChu: "Hoạt động tốt" },
        { stt: "02", ten: "Màn hình chiếu / Máy chiếu & Giáo trình gốc", dvt: "Bộ", sl: "01", ghiChu: "Hoạt động tốt" }
      ],
      buocLenLop,
      phuLuc1_ThucHanh: phuLuc1,
      phuLuc2_SaiHong: phuLuc2,
      phuLuc3_TieuChi: phuLuc3,
      phuLuc4_TracNghiem: phuLuc4,
      customHtml: "",
      signedByTeacher: false,
      signedByDeptHead: false,
      authHash: "",
      nguonTaiLieu: extracted.usedFiles.length ? extracted.usedFiles : (sources || []).map(s => s.name),
      sourceContextPreview: extracted.combinedContext.slice(0, 16000)
    };
  }

  // Gọi AI Online tự động: ưu tiên `gemini-flash-lite-latest` -> `gemini-2.5-flash` -> `gemini-2.0-flash` -> `gemini-1.5-flash` (hoặc Groq `gsk_`)
  async function enrichLessonPlanWithAI(ga, settings) {
    const keyPool = (window.GDNN_CLOUD && window.GDNN_CLOUD.getApiKeyPool) ? window.GDNN_CLOUD.getApiKeyPool(settings) : [];
    const key = String((settings && settings.geminiApiKey) || (keyPool[0] && keyPool[0].key) || "").trim();
    if (!key) {
      return { ok: false, usedModel: "", reason: "Chưa nhập API Key trong Cài đặt & Đồng bộ (hỗ trợ tối đa 3 Key xoay vòng)." };
    }
    const prompt = [
      `Bạn là chuyên gia sư phạm Giáo dục nghề nghiệp soạn Giáo án Tích hợp chuẩn NotebookLM (bám sát 100% tài liệu giáo trình & PPCT đã cung cấp, KHÔNG viết chung chung) theo đúng chuẩn mẫu Trung tâm GDNN-GDTX Hoài Ân.`,
      `Thông tin bài học: "${ga.tenBai}" (${ga.moDun}), tổng ${ga.thoiLuongGio} giờ (LT: ${ga.gioLT} giờ; TH: ${ga.gioTH} giờ).`,
      `YÊU CẦU BẮT BUỘC: Chỉ trả về 01 khối JSON thuần hợp lệ với ĐẦY ĐỦ các khóa sau:`,
      `{`,
      `  "mucTieuKienThuc": "3-4 gạch đầu dòng cụ thể trích từ giáo trình (phân cách bằng \\n)",`,
      `  "mucTieuKyNang": "2-3 gạch đầu dòng kỹ năng thao tác cụ thể (phân cách bằng \\n)",`,
      `  "mucTieuThaiDo": "2 gạch đầu dòng năng lực tự chủ & trách nhiệm (phân cách bằng \\n)",`,
      `  "thietBi": "2 gạch đầu dòng: Hồ sơ giảng dạy & Thiết bị, dụng cụ cụ thể",`,
      `  "danNhap": "Tình huống thực tế cụ thể gắn với bài học",`,
      `  "lyThuyet": "Các tiểu mục 3.1.1, 3.1.2, 3.1.3, 3.1.4 chi tiết bám sát giáo trình (phân cách bằng \\n)",`,
      `  "trinhTu": "Thao tác mẫu chi tiết 5 bước B1..B5 (phân cách bằng \\n)",`,
      `  "saiHongSummary": "5 gạch đầu dòng sai hỏng thường gặp (phân cách bằng \\n)",`,
      `  "phuLuc1_ThucHanh": [{"tt":"1","buoc":"Bước 1: ...","pp":"Thao tác chi tiết...","tb":"Thiết bị...","luuY":"Lưu ý an toàn..."} ... đủ 5 bước],`,
      `  "phuLuc2_SaiHong": [{"tt":"1","loi":"Sai hỏng...","nn":"Nguyên nhân...","kp":"Biện pháp khắc phục..."} ... đủ 5 dòng],`,
      `  "phuLuc3_TieuChi": [{"tt":"1","nd":"Bước 1: ...","diem":"1,0"},{"tt":"2","nd":"Bước 2: ...","diem":"1,0"},{"tt":"3","nd":"Bước 3: ...","diem":"2,0"},{"tt":"4","nd":"Bước 4: ...","diem":"1,0"},{"tt":"5","nd":"Bước 5: ...","diem":"1,0"},{"tt":"6","nd":"Xác định và khắc phục sai hỏng","diem":"1,0"}],`,
      `  "phuLuc4_TracNghiem": [{"muc":"Nhận biết","q":"...","a":"...","b":"...","c":"...","d":"...","ans":"B"}, {"muc":"Thông hiểu",...}, {"muc":"Vận dụng",...}, {"muc":"Vận dụng thực tiễn",...}]`,
      `}`,
      ga.sourceContextPreview ? `\nTÀI LIỆU NGUỒN GIÁO TRÌNH & PPCT ĐÃ NẠP:\n${ga.sourceContextPreview.slice(0, 15000)}` : ""
    ].join("\n");

    let rawText = "";
    let usedModel = "";

    // Ưu tiên xoay vòng tự động tối đa 3 API Key (Gemini + Groq) qua GDNN_CLOUD (v3.9.16)
    if (window.GDNN_CLOUD && typeof window.GDNN_CLOUD.callAiTextWithRotation === "function") {
      const rot = await window.GDNN_CLOUD.callAiTextWithRotation(settings, prompt, { jsonMode: true, temperature: 0.3 });
      if (!rot.ok) return { ok: false, usedModel: "", reason: rot.reason };
      rawText = rot.text;
      usedModel = `${rot.usedModel} (${rot.usedLabel || "Key " + rot.usedSlot})`;
    } else if (key.startsWith("gsk_")) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: prompt }], temperature: 0.3 })
      });
      if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
      const d = await res.json();
      rawText = d?.choices?.[0]?.message?.content || "";
      usedModel = "groq/llama-3.3-70b-versatile";
    } else {
      const candidates = Array.from(new Set([
        "gemini-flash-lite-latest",
        settings.geminiModel,
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-1.5-flash"
      ].filter(Boolean)));
      let lastErr = "";
      for (const mdl of candidates) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(key)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.3, responseMimeType: "application/json" }
            })
          });
          if (res.ok) {
            const d = await res.json();
            rawText = d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            usedModel = mdl;
            if (settings) settings.geminiModel = mdl;
            break;
          }
          const errJson = await res.json().catch(() => ({}));
          lastErr = `HTTP ${res.status}: ${errJson?.error?.message || mdl}`;
          if (res.status !== 404 && res.status !== 429 && res.status !== 503) break;
        } catch (e) {
          lastErr = e.message || String(e);
        }
      }
      if (!rawText) return { ok: false, usedModel: "", reason: lastErr || "Không kết nối được mô hình Gemini AI." };
    }

    const mJson = rawText.match(/\{[\s\S]*\}/);
    if (!mJson) return { ok: false, usedModel, reason: "Phản hồi AI không đúng định dạng JSON." };
    const parsed = JSON.parse(mJson[0]);

    if (parsed.mucTieuKienThuc) ga.mucTieuKienThuc = String(parsed.mucTieuKienThuc);
    if (parsed.mucTieuKyNang) ga.mucTieuKyNang = String(parsed.mucTieuKyNang);
    if (parsed.mucTieuThaiDo) ga.mucTieuThaiDo = String(parsed.mucTieuThaiDo);
    if (parsed.thietBi) ga.thietBi = String(parsed.thietBi);
    if (Array.isArray(ga.buocLenLop)) {
      const setStep = (tt, txt) => {
        if (!txt) return;
        const st = ga.buocLenLop.find(b => String(b.tt) === tt);
        if (st) st.chiTietNoiDung = String(txt);
      };
      setStep("1", parsed.danNhap);
      setStep("3.1", parsed.lyThuyet);
      setStep("3.2", parsed.trinhTu);
      setStep("3.3", parsed.saiHongSummary);
    }
    if (Array.isArray(parsed.phuLuc1_ThucHanh) && parsed.phuLuc1_ThucHanh.length) ga.phuLuc1_ThucHanh = parsed.phuLuc1_ThucHanh;
    if (Array.isArray(parsed.phuLuc2_SaiHong) && parsed.phuLuc2_SaiHong.length) ga.phuLuc2_SaiHong = parsed.phuLuc2_SaiHong;
    if (Array.isArray(parsed.phuLuc3_TieuChi) && parsed.phuLuc3_TieuChi.length) ga.phuLuc3_TieuChi = parsed.phuLuc3_TieuChi;
    if (Array.isArray(parsed.phuLuc4_TracNghiem) && parsed.phuLuc4_TracNghiem.length) ga.phuLuc4_TracNghiem = parsed.phuLuc4_TracNghiem;
    ga.aiModelUsed = usedModel;
    return { ok: true, usedModel };
  }


  // Kiểm tra tên tệp / phân loại có phải là PPCT (Phân phối chương trình / Kế hoạch giảng dạy) hay không (v3.9.0)
  function isPpctFile(fileName, moDun = "") {
    const hay = normKey(`${fileName || ""} ${moDun || ""}`);
    return /(ppct|phan phoi|ke hoach giang day|khgd|tien do dao tao|lich giang day|kh giang day)/.test(hay);
  }

  // Tự động bóc tách danh sách Mô-đun & Bài học chi tiết TỪ MỌI FILE PPCT (Excel bảng 11–15 cột, Word, PDF, TXT — sạch 100%, không còn ký tự `|` hay tên GV!)
  function parsePpctLessonsFromText(rawText, vocName = "") {
    const txt = String(rawText || "");
    if (!txt.trim()) return [];
    const lines = txt.split(/\r?\n+/).map(x => x.trim()).filter(Boolean);
    const outMap = new Map();
    const outOrder = [];
    let curMod = "MĐ 01";
    let lastDateVN = "";

    const isLessonCell = (c) =>
      /^(?:b[aà]i\s*\d+|ch[uư][oơ]ng\s*\d+|ch[uủ]\s*[đd][eề]\s*\d+|b[aà]i\s*ki[eể]m\s*tra|ki[eể]m\s*tra\s*[đd][iị]nh\s*k[yỳ]|ki[eể]m\s*tra\s*k[eế]t\s*th[uú]c|[oô]n(?:\s*t[aậ]p)?\s*(?:,|và|&)?\s*ki[eể]m\s*tra)/i.test(c);

    for (const rawLine of lines) {
      // Nhận diện chuyển Mô-đun
      const mMod = rawLine.match(/(?:m[oô]\s*[-–]?\s*[đd]un|mđ|md)\s*0?(\d{1,2})\b/i);
      if (mMod && !/b[aà]i\s*\d+/i.test(rawLine) && rawLine.length <= 180) {
        curMod = `MĐ ${String(parseInt(mMod[1], 10)).padStart(2, "0")}`;
      }

      // Cập nhật ngày gần nhất xuất hiện trên dòng (xử lý cả DD/MM/YYYY, YYYY-MM-DD và số serial Excel)
      const dtFound = extractDateFromStr(rawLine);
      if (dtFound) lastDateVN = dtFound;

      let lessonTitleRaw = "";
      let ltVal = 0, thVal = 0, explicitHours = false;
      let isExam = false;

      if (rawLine.includes("|")) {
        const cells = rawLine.split("|").map(c => sanitizePlainText(c)).filter(Boolean);
        const lIdx = cells.findIndex(isLessonCell);
        if (lIdx < 0) continue;
        lessonTitleRaw = cells[lIdx];
        isExam = /ki[eể]m\s*tra/i.test(lessonTitleRaw);

        // Kiểm tra trường hợp dạng văn bản `MĐ 01 | Bài 1: ... (LT: 2; TH: 6) — 10/07/2026`
        const mLT = rawLine.match(/(?:lt|l[yý]\s*thuy[eế]t)\s*[:\-]?\s*(\d{1,2})/i);
        const mTH = rawLine.match(/(?:th|th[uự]c\s*h[aà]nh)\s*[:\-]?\s*(\d{1,2})/i);
        if (mLT || mTH) {
          ltVal = mLT ? parseInt(mLT[1], 10) : 0;
          thVal = mTH ? parseInt(mTH[1], 10) : 0;
          explicitHours = true;
        } else {
          // Trường hợp dòng bảng Excel PPCT (VD: `...| Bài 2: ... | My | 2 | 1` hoặc `...| Bài 1: ... | My | 1 | 7`)
          const tailNums = cells.slice(lIdx + 1).filter(c => /^\d{1,2}$/.test(c)).map(c => parseInt(c, 10));
          if (tailNums.length >= 1) {
            const isPracticeRow = /\(\s*(?:tt|th|th[uự]c\s*h[aà]nh)\s*\)/i.test(lessonTitleRaw);
            // Bỏ cột cuối cùng nếu là cột Ghi chú (tổng giờ cả ngày >= 5 ở dòng đầu ngày) khi có >= 2 số mà số cuối >= tổng các số trước
            const hrsNums = (tailNums.length >= 2 && tailNums[tailNums.length - 1] >= 5 && tailNums[tailNums.length - 1] >= tailNums.slice(0, -1).reduce((a, b) => a + b, 0))
              ? tailNums.slice(0, -1)
              : tailNums;
            if (isExam) {
              ltVal = 0; thVal = hrsNums[0] || 1;
            } else if (hrsNums.length >= 2) {
              ltVal = hrsNums[0]; thVal = hrsNums[1];
            } else if (hrsNums.length === 1) {
              if (isPracticeRow) { ltVal = 0; thVal = hrsNums[0]; }
              else { ltVal = hrsNums[0]; thVal = 0; }
            }
            explicitHours = true;
          }
        }
      } else {
        if (!isLessonCell(rawLine) || rawLine.length > 200) continue;
        lessonTitleRaw = rawLine;
        isExam = /ki[eể]m\s*tra/i.test(rawLine);
        const mLT = rawLine.match(/(?:lt|l[yý]\s*thuy[eế]t)\s*[:\-]?\s*(\d{1,2})/i);
        const mTH = rawLine.match(/(?:th|th[uự]c\s*h[aà]nh)\s*[:\-]?\s*(\d{1,2})/i);
        if (mLT || mTH) {
          ltVal = mLT ? parseInt(mLT[1], 10) : 0;
          thVal = mTH ? parseInt(mTH[1], 10) : 0;
          explicitHours = true;
        }
      }

      const cleanTitle = cleanLessonTitle(lessonTitleRaw);
      if (!cleanTitle || cleanTitle.length < 5) continue;

      const dedupKey = normKey(`${curMod} ${cleanTitle}`).slice(0, 70);
      if (!outMap.has(dedupKey)) {
        const rec = {
          ma: curMod,
          ten: cleanTitle.slice(0, 120),
          lt: explicitHours ? ltVal : (isExam ? 0 : 2),
          th: explicitHours ? thVal : (isExam ? 2 : 6),
          firstDate: dtFound || lastDateVN || "",
          lastDate: dtFound || lastDateVN || "",
          isExam
        };
        outMap.set(dedupKey, rec);
        outOrder.push(rec);
      } else if (explicitHours) {
        const ex = outMap.get(dedupKey);
        ex.lt += ltVal;
        ex.th += thVal;
        if (dtFound || lastDateVN) ex.lastDate = dtFound || lastDateVN;
      }
      if (outOrder.length >= 60) break;
    }

    return outOrder.map((it, idx) => {
      let ngayStr = "Theo PPCT";
      if (it.firstDate && it.lastDate && it.firstDate !== it.lastDate) {
        ngayStr = `${it.firstDate} - ${it.lastDate}`;
      } else if (it.firstDate) {
        ngayStr = it.firstDate;
      }
      return {
        ma: it.ma,
        so: String(idx + 1).padStart(2, "0"),
        ten: it.ten,
        lt: it.lt,
        th: it.th,
        ngay: ngayStr,
        isExam: it.isExam
      };
    });
  }

  return {
    sanitizePlainText,
    cleanLessonTitle,
    formatLessonDateRange,
    isPpctFile,
    parsePpctLessonsFromText,
    extractSourcesForLesson,
    synthesizeDeepLessonPlanOffline,
    enrichLessonPlanWithAI
  };
})();
