
import ThemeItem from './ThemeItem';
import { SurveyTheme } from '@/entities/surveyTheme/model/types';
export default function ThemesList({themes}:{themes:SurveyTheme[];onDelete?:(id:number)=>void}){return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{themes.map(theme=><ThemeItem key={theme.id} theme={theme}/>)}</div>}
