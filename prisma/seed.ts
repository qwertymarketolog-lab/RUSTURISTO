import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Synthetic, non-login fixtures only. No production credentials or real personal data.
const ids = {
  users: ["10000000-0000-4000-8000-000000000001","10000000-0000-4000-8000-000000000002","10000000-0000-4000-8000-000000000003"],
  regions: ["20000000-0000-4000-8000-000000000001","20000000-0000-4000-8000-000000000002"],
  categories: ["30000000-0000-4000-8000-000000000001","30000000-0000-4000-8000-000000000002","30000000-0000-4000-8000-000000000003","30000000-0000-4000-8000-000000000004"],
  places: Array.from({length:8},(_,i)=>`40000000-0000-4000-8000-${String(i+1).padStart(12,"0")}`),
  routes: ["50000000-0000-4000-8000-000000000001","50000000-0000-4000-8000-000000000002"],
  points: ["60000000-0000-4000-8000-000000000001","60000000-0000-4000-8000-000000000002","60000000-0000-4000-8000-000000000003"],
  media: ["70000000-0000-4000-8000-000000000001","70000000-0000-4000-8000-000000000002","70000000-0000-4000-8000-000000000003","70000000-0000-4000-8000-000000000004"],
};

async function main() {
  if (!["local", "test"].includes(process.env.APP_ENV ?? "")) {
    throw new Error("Refusing to seed: set APP_ENV=local or APP_ENV=test.");
  }

  const userDefs = [
    ["seed-admin@rusturisto.invalid","Seed Admin"],
    ["seed-editor@rusturisto.invalid","Seed Editor"],
    ["seed-moderator@rusturisto.invalid","Seed Moderator"],
  ] as const;
  for (let i=0;i<userDefs.length;i++) {
    await prisma.user.upsert({
      where:{id:ids.users[i]},
      update:{displayName:userDefs[i][1],status:"disabled"},
      create:{id:ids.users[i],email:userDefs[i][0],displayName:userDefs[i][1],passwordHash:"SEED_ACCOUNT_DISABLED_NO_PASSWORD",status:"disabled"},
    });
  }

  const roleDefs = [
    ["admin","Administrator"],["editor","Editor"],["moderator","Moderator"],
  ] as const;
  const roleRows = [];
  for (const [key,name] of roleDefs) {
    roleRows.push(await prisma.role.upsert({where:{key},update:{name},create:{key,name}}));
  }
  const permissionKeys = [
    "place.read","place.create","place.update","place.publish","route.read","route.create","route.update","route.publish",
    "media.read","media.upload","media.delete","feedback.read","feedback.moderate","users.manage","roles.manage","audit.read",
  ];
  const permissionRows = [];
  for (const key of permissionKeys) {
    permissionRows.push(await prisma.permission.upsert({where:{key},update:{description:`Seed permission: ${key}`},create:{key,description:`Seed permission: ${key}`}}));
  }
  const roleGrants: Record<string,string[]> = {
    admin: permissionKeys,
    editor: ["place.read","place.create","place.update","route.read","route.create","route.update","media.read","media.upload"],
    moderator: ["place.read","route.read","feedback.read","feedback.moderate","media.read"],
  };
  for (let r=0;r<roleRows.length;r++) {
    const userId=ids.users[r], role=roleRows[r];
    await prisma.userRole.upsert({
      where:{userId_roleId:{userId,roleId:role.id}},
      update:{assignedBy:ids.users[0]},
      create:{userId,roleId:role.id,assignedBy:ids.users[0]},
    });
    for (const key of roleGrants[role.key] ?? []) {
      const permission=permissionRows.find(p=>p.key===key)!;
      await prisma.rolePermission.upsert({
        where:{roleId_permissionId:{roleId:role.id,permissionId:permission.id}},
        update:{},
        create:{roleId:role.id,permissionId:permission.id},
      });
    }
  }

  const regionDefs = [
    {id:ids.regions[0],slug:"demo-north",name:"Демонстрационный север",countryCode:"XX",status:"published"},
    {id:ids.regions[1],slug:"demo-south",name:"Демонстрационный юг",countryCode:"XX",status:"published"},
  ];
  for (const row of regionDefs) await prisma.region.upsert({where:{id:row.id},update:row,create:row});

  const categoryDefs = [
    ["museum","Музеи"],["nature","Природа"],["heritage","Наследие"],["viewpoint","Смотровые площадки"],
  ] as const;
  for (let i=0;i<categoryDefs.length;i++) {
    const [slug,name]=categoryDefs[i];
    await prisma.category.upsert({where:{id:ids.categories[i]},update:{slug,name,status:"published"},create:{id:ids.categories[i],slug,name,status:"published",sortOrder:i}});
  }

  const statuses=["published","published","published","published","draft","draft","review","archived"];
  for (let i=0;i<8;i++) {
    const row={id:ids.places[i],regionId:ids.regions[i%2],categoryId:ids.categories[i%4],slug:`demo-place-${i+1}`,name:`Демонстрационный объект ${i+1}`,shortDescription:"Синтетическая карточка для тестирования.",description:"Тестовый контент. Не является описанием реального места.",status:statuses[i],verificationStatus:"checked",createdBy:ids.users[0],updatedBy:ids.users[0]};
    await prisma.place.upsert({where:{id:row.id},update:row,create:row});
  }

  const mediaDefs=[
    {id:ids.media[0],objectKey:"seed/image-ready.webp",mediaType:"image",mimeType:"image/webp",sizeBytes:12000n,status:"ready",originalFilename:"seed-image.webp",altText:"Демонстрационное изображение"},
    {id:ids.media[1],objectKey:"seed/image-placeholder.webp",mediaType:"image",mimeType:"image/webp",sizeBytes:9000n,status:"ready",originalFilename:"seed-placeholder.webp"},
    {id:ids.media[2],objectKey:"seed/audio-ready.mp3",mediaType:"audio",mimeType:"audio/mpeg",sizeBytes:32000n,durationSeconds:90,status:"ready",originalFilename:"seed-audio.mp3"},
    {id:ids.media[3],objectKey:"seed/audio-unavailable.mp3",mediaType:"audio",mimeType:"audio/mpeg",sizeBytes:1n,status:"failed",originalFilename:"seed-unavailable.mp3"},
  ];
  for (const row of mediaDefs) await prisma.mediaAsset.upsert({where:{id:row.id},update:row,create:row});

  for (const [i,mediaId] of [[0,ids.media[0]],[1,ids.media[1]]] as const) {
    await prisma.placeMedia.upsert({
      where:{placeId_mediaAssetId:{placeId:ids.places[i],mediaAssetId:mediaId}},
      update:{sortOrder:0,isCover:true},
      create:{placeId:ids.places[i],mediaAssetId:mediaId,sortOrder:0,isCover:true},
    });
  }

  const routeDefs=[
    {id:ids.routes[0],regionId:ids.regions[0],slug:"demo-published-route",title:"Демонстрационный опубликованный маршрут",summary:"Тестовый маршрут с тремя точками.",description:"Синтетические данные для проверки порядка и типов точек.",status:"published"},
    {id:ids.routes[1],regionId:ids.regions[1],slug:"demo-draft-route",title:"Черновой демонстрационный маршрут",summary:"Маршрут для CMS.",description:"Синтетический черновик.",status:"draft"},
  ];
  for (const row of routeDefs) await prisma.route.upsert({where:{id:row.id},update:row,create:row});
  const pointDefs=[
    {id:ids.points[0],routeId:ids.routes[0],placeId:ids.places[0],orderIndex:1,title:"Связанная точка",description:"Ссылка на демонстрационный объект.",latitude:"55.750000",longitude:"37.610000",audioAssetId:ids.media[2],status:"published"},
    {id:ids.points[1],routeId:ids.routes[0],orderIndex:2,title:"Точка только с координатами",description:"Демонстрационная координатная точка.",latitude:"55.760000",longitude:"37.620000",status:"published"},
    {id:ids.points[2],routeId:ids.routes[0],placeId:ids.places[1],orderIndex:3,title:"Смешанная точка",description:"Связь с объектом и собственные координаты.",latitude:"55.770000",longitude:"37.630000",status:"published"},
  ];
  for (const row of pointDefs) await prisma.routePoint.upsert({where:{id:row.id},update:row,create:row});

  const feedbackDefs=[
    ["new","factual_error"],["in_review","correction"],["resolved","contact"],["rejected","other"],
  ] as const;
  for (let i=0;i<feedbackDefs.length;i++) {
    const [status,type]=feedbackDefs[i];
    const row={id:`80000000-0000-4000-8000-${String(i+1).padStart(12,"0")}`,subjectType:i===3?"general":"place",subjectId:i===3?null:ids.places[0],type,message:`Синтетическое тестовое обращение номер ${i+1}.`,status,handledBy:i===0?null:ids.users[2]};
    await prisma.feedbackSubmission.upsert({where:{id:row.id},update:row,create:row});
  }

  await prisma.auditLog.upsert({
    where:{id:"90000000-0000-4000-8000-000000000001"},
    update:{action:"seed.completed",entityType:"seed",entityId:null,actorUserId:ids.users[0]},
    create:{id:"90000000-0000-4000-8000-000000000001",action:"seed.completed",entityType:"seed",actorUserId:ids.users[0]},
  });
}

main()
  .then(async()=>{await prisma.$disconnect();})
  .catch(async(error)=>{console.error(error);await prisma.$disconnect();process.exitCode=1;});
