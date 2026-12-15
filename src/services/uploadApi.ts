import { axiosClient } from './axiosClient';

export interface PickedImageFile {
  uri: string;
  type: string;
  name: string;
}

export interface UploadResponse {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
}

export const uploadApi = {
  async uploadImage(
    file: PickedImageFile,
    folder: 'posts' | 'avatars' | 'covers' | 'chat' | 'groups' = 'posts',
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('image', {
      uri: file.uri,
      type: file.type || 'image/jpeg',
      name: file.name || `upload-${Date.now()}.jpg`,
    } as unknown as Blob);

    const { data } = await axiosClient.post<UploadResponse>(
      '/uploads/image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      },
    );
    return data;
  },
};
