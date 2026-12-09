import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ADMISSION, DEPARTMENTS, NEWS } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { NewsCard } from '../../shared/news-card/news-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, DepartmentCard, NewsCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  protected readonly departments = DEPARTMENTS;
  protected readonly news = NEWS;
  protected readonly admissionDocs = ADMISSION.documents;
}
