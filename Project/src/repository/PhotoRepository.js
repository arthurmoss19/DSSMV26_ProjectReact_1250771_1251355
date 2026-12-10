import BaseRepository from './BaseRepository';
import RestDbApi from '../api/RestDbApi';
import ImgBbApi from '../api/ImgBbApi';
import Mapper from '../api/dto/Mapper';
import Config, {isKeyMissing} from '../config/Config';
import Photo from '../model/Photo';
import DateUtils from '../util/DateUtils';
import ImageUtils from '../util/ImageUtils';
import Strings from '../util/Strings';


export default class PhotoRepository extends BaseRepository {
  getPhotos(placeId, callback) {
    const promise = RestDbApi.getPhotos(
      this.filter('placeId', placeId),
      this.orderBy('takenAt', false),
    ).then((list) => (list || []).map(Photo.fromJson));
    this.enqueue(promise, callback);
  }

  upload(file, placeId, caption, callback) {
    if (!file || !file.uri) {
      callback.onError(Strings.photoFileError);
      return;
    }
    if (isKeyMissing(Config.IMGBB_KEY)) {
      callback.onError(Strings.imgBbKeyMissing);
      return;
    }

    const promise = ImgBbApi.upload(
      Config.IMGBB_KEY,
      ImageUtils.toUploadFile(file),
    ).then((response) => {
      if (!response || !response.success || !response.data || !response.data.url) {
        throw new Error(Strings.photoUploadFailed);
      }
      return response.data.url;
    });

    this.enqueue(promise, {
      onSuccess: (url) => this.createPhotoRecord(placeId, url, caption, callback),
      onError: (message) => callback.onError(message),
    });
  }

  createPhotoRecord(placeId, mediaId, caption, callback) {
    const photo = Mapper.toPhoto(placeId, mediaId, caption, DateUtils.now());
    const promise = RestDbApi.createPhoto(photo).then(Photo.fromJson);
    this.enqueue(promise, callback);
  }

  delete(photoId, callback) {
    const promise = RestDbApi.deletePhoto(photoId).then(() => null);
    this.enqueue(promise, callback);
  }

  deleteByPlace(placeId, callback) {
    const promise = RestDbApi.getPhotos(this.filter('placeId', placeId), null).then(
      (list) => (list || []).map(Photo.fromJson),
    );

    this.enqueue(promise, {
      onSuccess: (photos) => this.deleteNext(photos, 0, callback),
      onError: () => callback.onSuccess(null),
    });
  }

  deleteNext(photos, index, callback) {
    if (!photos || index >= photos.length) {
      callback.onSuccess(null);
      return;
    }
    this.enqueue(RestDbApi.deletePhoto(photos[index].id).then(() => null), {
      onSuccess: () => this.deleteNext(photos, index + 1, callback),
      onError: () => this.deleteNext(photos, index + 1, callback),
    });
  }

  static mediaUrl(photo) {
    if (!photo || !photo.mediaId) {
      return null;
    }
    const mediaId = photo.mediaId;
    if (mediaId.startsWith('http://') || mediaId.startsWith('https://')) {
      return mediaId;
    }
    const base = Config.RESTDB_URL.endsWith('/')
      ? Config.RESTDB_URL
      : Config.RESTDB_URL + '/';
    return base + 'media/' + mediaId + '?s=w&apikey=' + Config.RESTDB_KEY;
  }
}
