import { ENABLE_MULTI_IMAGE_UPLOAD } from "~/config";

type ImageInputs = {
  onchoImage?: string | null;
  schistoImage?: string | null;
  lfImage?: string | null;
  helminthImage?: string | null;
};

export function appendImages(formData: FormData, images: ImageInputs) {
  const entries: Array<{ key: string; uri?: string | null; name: string }> = [
    { key: "onchoImage", uri: images.onchoImage, name: "oncho.jpg" },
    { key: "schistoImage", uri: images.schistoImage, name: "schisto.jpg" },
    { key: "lfImage", uri: images.lfImage, name: "lf.jpg" },
    { key: "helminthImage", uri: images.helminthImage, name: "helminth.jpg" },
  ];

  if (!ENABLE_MULTI_IMAGE_UPLOAD) {
    const first = entries.find(e => !!e.uri);
    if (first?.uri) {
      formData.append(first.key, { uri: first.uri, name: first.name, type: "image/jpeg" } as any);
    }
    return;
  }

  for (const e of entries) {
    if (e.uri) {
      formData.append(e.key, { uri: e.uri, name: e.name, type: "image/jpeg" } as any);
    }
  }
}


