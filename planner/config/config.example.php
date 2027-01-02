<?php
// Kurulum sihirbazı bu dosyayı config.php olarak kendisi yazar. Elle kurmak istersen kopyala ve doldur.
return [
    'app' => [
        'name'  => 'Planner',
        'url'   => 'https://ornek.com/planner',   // E-postalardaki bağlantılar için, sonda / yok
        'debug' => false,
    ],
    'db' => [
        'host' => 'localhost', 'port' => 3306, 'name' => 'planner', 'user' => 'planner', 'pass' => '',
    ],
    'mail' => [
        'driver' => 'mail',        // mail | smtp | log (storage/mail.log dosyasına yazar)
        'from'   => 'planner@ornek.com',
        'host'   => '', 'port' => 587, 'user' => '', 'pass' => '',
        'secure' => 'tls',         // tls (587) | ssl (465) | '' (şifresiz)
    ],
];
