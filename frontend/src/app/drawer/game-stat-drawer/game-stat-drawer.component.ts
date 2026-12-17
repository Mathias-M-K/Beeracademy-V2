import {Component, computed, inject, signal, Signal} from '@angular/core';
import {
  ChartComponent,
  ApexAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexStroke,
  ApexMarkers, ApexYAxis
} from "ng-apexcharts";
import {GameService} from '../../services/game/game.service';
import {SegmentedControl} from '../../common/segmented-control/segmented-control';
import {Dot} from '../../common/dot/dot';
import {GameTimeFormatPipe} from '../../pipes/game-time-format-pipe';

interface Stat {
  statName: string;
  seriesData: Signal<ApexAxisChartSeries>;
  seriesUnit: string;
  seriesFormatter: (value: number) => string;
}

@Component({
  imports: [
    ChartComponent,
    SegmentedControl,
    Dot
  ],
  selector: 'app-game-stat-drawer',
  styleUrl: './game-stat-drawer.component.scss',
  templateUrl: './game-stat-drawer.component.html',
})
export class GameStatDrawerComponent {

  private readonly gameService = inject(GameService);
  private readonly players = this.gameService.players;

  protected readonly sortedPlayers = computed(() => {
    const series = this.selectedSeries();
    return this.players()
      .map((player, i) => ({player, latest: (series[i]?.data as number[] | undefined)?.at(-1) ?? 0}))
      .sort((a, b) => b.latest - a.latest)
      .map(entry => entry.player);
  });

  protected readonly colors = this.players().map(player => player.color);

  protected readonly sipsTotal: Signal<ApexAxisChartSeries> = computed(() =>
    this.players().map(player => {
      let total = 0;
      const totalSips = (player.stats.turns ?? []).map(turn => total += turn.card?.rank ?? 0);
      return {name: player.name, data: totalSips};
    })
  );

  protected readonly sipsAvg: Signal<ApexAxisChartSeries> = computed(() =>
    this.players().map(player => {
      let total = 0;
      const avgSips = (player.stats.turns ?? []).map((turn, i) => {
        total += turn.card?.rank ?? 0;
        return total / (i + 1);
      });
      return {name: player.name, data: avgSips};
    })
  );

  protected readonly roundTimeTotal: Signal<ApexAxisChartSeries> = computed(() =>
    this.players().map(player => {
      let total = 0;
      const totalTime = (player.stats.turns ?? []).map(turn => total += (turn.durationInMillis ?? 0));
      return {name: player.name, data: totalTime};
    })
  );

  protected readonly roundTimeAvg: Signal<ApexAxisChartSeries> = computed(() =>
    this.players().map(player => {
      let total = 0;
      const avgTime = (player.stats.turns ?? []).map((turn, i) => {
        total += (turn.durationInMillis ?? 0);
        return total / (i + 1);
      });
      return {name: player.name, data: avgTime};
    })
  );

  private readonly numberFormat = new Intl.NumberFormat(undefined, {maximumFractionDigits: 2});
  private readonly timeFormat = new GameTimeFormatPipe();
  private readonly formatNumber = (value: number) => this.numberFormat.format(value);
  private readonly formatTime = (value: number) => this.timeFormat.transform(value, 'mm:ss');

  protected readonly stats: Stat[] = [
    {statName: 'Slurke', seriesData: this.sipsTotal, seriesUnit: 'Slurke', seriesFormatter: this.formatNumber},
    {statName: 'Slurke.avg', seriesData: this.sipsAvg, seriesUnit: 'Slurke', seriesFormatter: this.formatNumber},
    {statName: 'Tid', seriesData: this.roundTimeTotal, seriesUnit: 'mm:ss', seriesFormatter: this.formatTime},
    {statName: 'Tid.avg', seriesData: this.roundTimeAvg, seriesUnit: 'mm:ss', seriesFormatter: this.formatTime},
  ];
  protected readonly shownSegmentOptions = computed(() => this.stats.map(stat => stat.statName));
  protected readonly selectedSegmentOption = signal<number>(0);
  protected readonly selectedStat = computed(() => this.stats[this.selectedSegmentOption()]);
  protected readonly selectedSeries = computed(() => this.selectedStat().seriesData())

  protected readonly yAxis: ApexYAxis = {
    labels: {formatter: value => this.selectedStat().seriesFormatter(value)}
  };

  readonly dataLabels: ApexDataLabels = {enabled: false}
  readonly title: ApexTitleSubtitle = {}
  readonly stroke: ApexStroke = {curve: "smooth"};
  // readonly markers: ApexMarkers = {size: 6, hover: {size: 10}}
  readonly markers: ApexMarkers = {}

  readonly chart: Signal<ApexChart> = signal({type: 'line', height: '100%', width: '100%'});

}
