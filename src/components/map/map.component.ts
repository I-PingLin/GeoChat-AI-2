import { Component, ChangeDetectionStrategy, ViewChild, ElementRef, AfterViewInit, output, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;
  locationChanged = output<{ lat: number; lng: number }>();

  private map: any; // google.maps.Map
  private marker: any; // google.maps.Marker
  private mapReadyListener: (() => void) | undefined;

  ngAfterViewInit(): void {
    if ((window as any).mapReady) {
      this.initMap();
    } else {
      this.mapReadyListener = () => this.initMap();
      window.addEventListener('mapready', this.mapReadyListener);
    }
  }

  ngOnDestroy(): void {
    if (this.mapReadyListener) {
      window.removeEventListener('mapready', this.mapReadyListener);
    }
  }

  private initMap(): void {
    const mapOptions = {
      center: { lat: 20, lng: 0 },
      zoom: 2,
      disableDefaultUI: true,
      zoomControl: true,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
        {
          featureType: 'administrative.locality',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#d59563' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#d59563' }],
        },
        {
          featureType: 'poi.park',
          elementType: 'geometry',
          stylers: [{ color: '#263c3f' }],
        },
        {
          featureType: 'poi.park',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#6b9a76' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#38414e' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#212a37' }],
        },
        {
          featureType: 'road',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#9ca5b3' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry',
          stylers: [{ color: '#746855' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#1f2835' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#f3d19c' }],
        },
        {
          featureType: 'transit',
          elementType: 'geometry',
          stylers: [{ color: '#2f3948' }],
        },
        {
          featureType: 'transit.station',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#d59563' }],
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#17263c' }],
        },
        {
          featureType: 'water',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#515c6d' }],
        },
        {
          featureType: 'water',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#17263c' }],
        },
      ]
    };

    this.map = new (window as any).google.maps.Map(this.mapContainer.nativeElement, mapOptions);

    this.map.addListener('click', (e: any) => {
      this.placeMarker(e.latLng);
    });
  }

  private placeMarker(location: any): void {
    if (this.marker) {
      this.marker.setPosition(location);
    } else {
      this.marker = new (window as any).google.maps.Marker({
        position: location,
        map: this.map,
        draggable: true,
        animation: (window as any).google.maps.Animation.DROP,
      });

      this.marker.addListener('dragend', (e: any) => {
        const pos = this.marker.getPosition();
        this.locationChanged.emit({ lat: pos.lat(), lng: pos.lng() });
      });
    }
    this.map.panTo(location);
    if(this.map.getZoom() < 10) {
      this.map.setZoom(12);
    }
    const pos = this.marker.getPosition();
    this.locationChanged.emit({ lat: pos.lat(), lng: pos.lng() });
  }
}
