
package com.maya.box;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.widget.RemoteViews;
import java.io.File;

public class PhotoWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {

        RemoteViews v = new RemoteViews(
            c.getPackageName(), R.layout.widget
        );

        Bitmap b = BitmapFactory.decodeFile(
            new File(c.getFilesDir(), "widget.jpg").getPath()
        );

        if (b != null) {
            v.setImageViewBitmap(R.id.photo, b);
        }

        Intent intent = new Intent(c, MainActivity.class);

        PendingIntent pi = PendingIntent.getActivity(
            c,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        v.setOnClickPendingIntent(R.id.photo, pi);

        m.updateAppWidget(ids, v);
    }

    static void refresh(Context c) {

        AppWidgetManager m = AppWidgetManager.getInstance(c);

        int[] ids = m.getAppWidgetIds(
            new ComponentName(c, PhotoWidget.class)
        );

        if (ids.length > 0) {
            new PhotoWidget().onUpdate(c, m, ids);
        }
    }
}
