import axios from 'axios';
import { DEFAULT_APPSFLYER_HEADERS, EM } from 'src/constants';

const ANDROID_API_URL = `https://hq1.appsflyer.com/api/raw-data/export/app/${EM.APPSFLYER.ANDROID_APP_ID}/in_app_events_report/v5`;
const IOS_API_URL = `https://hq1.appsflyer.com/api/raw-data/export/app/${EM.APPSFLYER.IOS_APP_ID}/in_app_events_report/v5`;

interface InAppEventData {
  [key: string]: any; // Define a more specific type based on actual data structure
}

/* May come response in csv need to convert its response */
export class AppsFlyerService {
  public async fetchInAppEventData(): Promise<{
    android: InAppEventData | null;
    ios: InAppEventData | null;
  }> {
    try {
      const [androidResponse, iosResponse] = await Promise.all([
        axios.get<InAppEventData>(ANDROID_API_URL, {
          headers: DEFAULT_APPSFLYER_HEADERS,
        }),
        axios.get<InAppEventData>(IOS_API_URL, {
          headers: DEFAULT_APPSFLYER_HEADERS,
        }),
      ]);

      return { android: androidResponse.data, ios: iosResponse.data };
    } catch (error) {
      console.error(
        'Error fetching data:',
        error.response ? error.response.data : error.message,
      );
      return { android: null, ios: null };
    }
  }
}
