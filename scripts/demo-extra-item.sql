INSERT INTO items (owner_id, title, category, price, quantity, description, status)
SELECT 1, '米色山羊绒围巾 · 200×70', '配饰', 210, 1,
       E'100% 山羊绒，冬天围过一次，没有起球。\n干洗过，附原包装袋。', 'off'
WHERE NOT EXISTS (SELECT 1 FROM items WHERE title LIKE '米色山羊绒围巾%');

SELECT id, title, status, quantity, (image_data IS NOT NULL) AS has_image FROM items ORDER BY id;
