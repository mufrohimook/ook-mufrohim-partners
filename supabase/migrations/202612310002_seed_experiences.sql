insert into public.experience_items(slug,title,situation,approach,status,sort_order) values
('tagihan-usaha-dan-pkpu','Tagihan usaha dan PKPU','Tagihan usaha tidak dibayar atau perusahaan menerima permohonan PKPU.','Meninjau bukti tagihan dan tenggat, lalu menyiapkan langkah yang sesuai dengan posisi para pihak.','published',4),
('sengketa-waris','Sengketa waris','Ahli waris memiliki perbedaan pandangan mengenai pembagian harta.','Menyusun kronologi dan dokumen pendukung untuk membahas opsi musyawarah maupun jalur peradilan.','published',5),
('pengembalian-dana-usaha','Pengembalian dana usaha','Dana yang ditempatkan dalam kerja sama usaha belum dikembalikan sesuai kesepakatan.','Menelaah perjanjian dan bukti transaksi, serta membahas korespondensi, negosiasi, atau langkah hukum yang relevan.','published',6)
on conflict (slug) do nothing;
