// Every image used by the PASS Coffee webpage lives in server/public/images
// and is registered here. The client never hardcodes image paths: it reads
// them from GET /api/images, and menu items reference images by `key`.

const IMAGE_BASE_PATH = "/images";

const siteImages = {
  background: {
    key: "background",
    url: `${IMAGE_BASE_PATH}/background.png`,
    alt: "A steaming cup of coffee on a sunlit window sill",
  },
};

const menuImages = [
  {
    key: "espresso",
    url: `${IMAGE_BASE_PATH}/espresso.png`,
    alt: "A shot of espresso with golden crema in a small white cup",
  },
  {
    key: "americano",
    url: `${IMAGE_BASE_PATH}/americano.png`,
    alt: "A hot americano in a tall white mug",
  },
  {
    key: "latte",
    url: `${IMAGE_BASE_PATH}/latte.png`,
    alt: "A caffe latte with rosetta latte art",
  },
  {
    key: "cappuccino",
    url: `${IMAGE_BASE_PATH}/cappuccino.png`,
    alt: "A cappuccino topped with foam and cocoa powder",
  },
  {
    key: "mojito",
    url: `${IMAGE_BASE_PATH}/mojito.png`,
    alt: "An iced coffee mojito with mint and lime",
  },
  {
    key: "biscuits",
    url: `${IMAGE_BASE_PATH}/biscuits.png`,
    alt: "A stack of golden butter biscuits on a plate",
  },
];

const menuImageMap = new Map(menuImages.map((image) => [image.key, image]));

function getMenuImage(key) {
  return menuImageMap.get(key) || null;
}

function isValidMenuImageKey(key) {
  return menuImageMap.has(key);
}

module.exports = {
  siteImages,
  menuImages,
  getMenuImage,
  isValidMenuImageKey,
};
