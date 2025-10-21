import { ENABLE_MULTI_IMAGE_UPLOAD } from "~/config";

type ImageInputs = {
  testImage?: string | null;
};

export function appendImages(formData: FormData, images: ImageInputs) {
  const entries: Array<{ key: string; uri?: string | null; name: string }> = [
    { key: "testImage", uri: images.testImage, name: "test.jpg" },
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


