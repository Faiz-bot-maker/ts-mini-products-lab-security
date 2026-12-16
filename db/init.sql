CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  price INT NOT NULL
);
INSERT INTO products (name, price)
SELECT * FROM (SELECT 'Keyboard' AS name, 150000 AS price UNION ALL
               SELECT 'Mouse', 75000 UNION ALL
               SELECT 'Lampu Meja', 90000) AS seed
WHERE NOT EXISTS (SELECT 1 FROM products);
