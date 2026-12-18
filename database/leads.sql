-- Base de datos de leads de la web de Dunber (MySQL / MariaDB de DonWeb).
-- Se corre una sola vez desde phpMyAdmin, con la base ya creada en el panel de DonWeb.

CREATE TABLE IF NOT EXISTS leads (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  creado        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  origen        VARCHAR(40)  NOT NULL COMMENT 'Formulario que lo envió: contacto | inicio',
  nombre        VARCHAR(120) NOT NULL,
  negocio       VARCHAR(150) NULL,
  tipo          VARCHAR(40)  NULL COMMENT 'Kiosco, Supermercado, Almacén, Restaurant, Otro',
  localidad     VARCHAR(100) NULL,
  telefono      VARCHAR(40)  NOT NULL,
  email         VARCHAR(150) NULL,
  mensaje       TEXT         NOT NULL,
  pagina        VARCHAR(255) NULL COMMENT 'URL desde donde se envió',
  ip            VARCHAR(45)  NULL,
  user_agent    VARCHAR(255) NULL,
  mail_enviado  TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 si salió el aviso por mail',
  estado        ENUM('nuevo','contactado','cliente','descartado') NOT NULL DEFAULT 'nuevo',
  notas         TEXT         NULL COMMENT 'Seguimiento interno del equipo comercial',
  PRIMARY KEY (id),
  KEY idx_creado (creado),
  KEY idx_estado (estado),
  KEY idx_ip_creado (ip, creado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
