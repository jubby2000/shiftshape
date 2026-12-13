'use client';
import type { ComponentType } from 'react';
import type { ComponentName } from '@shiftshape/core';
import type { coreOnly, docPages, examples, layoutPrimitives } from '../shell/registry';
import AppShell from './AppShell';
import ColorSchemeToggle from './ColorSchemeToggle';
import CodeBlock from './CodeBlock';
import BulletList from './BulletList';
import DescriptionList from './DescriptionList';
import Disclosure from './Disclosure';
import FileField from './FileField';
import HeadingGroup from './HeadingGroup';
import Stat from './Stat';
import Timeline from './Timeline';
import Masthead from './Masthead';
import Footer from './Footer';
import Mail from './Mail';
import GettingStarted from '../docs/pages/GettingStarted';
import AiTools from '../docs/pages/AiTools';
import Theming from '../docs/pages/Theming';
import LayoutGuide from '../docs/pages/LayoutGuide';
import ThemeAuthoring from '../docs/pages/ThemeAuthoring';
import Themes from '../docs/pages/Themes';
import Types from '../docs/pages/Types';
import Workspace from './Workspace';
import LayoutRules from './LayoutRules';
import Box from './Box';
import Row from './Row';
import Column from './Column';
import Grid from './Grid';
import Spacer from './Spacer';
import Container from './Container';
import Surface from './Surface';
import Text from './Text';
import Heading from './Heading';
import Button from './Button';
import IconButton from './IconButton';
import ToggleButton from './ToggleButton';
import Fab from './Fab';
import SegmentedControl from './SegmentedControl';
import Switch from './Switch';
import Checkbox from './Checkbox';
import CheckboxGroup from './CheckboxGroup';
import RadioGroup from './RadioGroup';
import Slider from './Slider';
import TextField from './TextField';
import SearchField from './SearchField';
import NumberField from './NumberField';
import OtpField from './OtpField';
import TagField from './TagField';
import Select from './Select';
import ComboBox from './ComboBox';
import DatePicker from './DatePicker';
import DateRangePicker from './DateRangePicker';
import Calendar from './Calendar';
import TimeField from './TimeField';
import ColorPicker from './ColorPicker';
import Dialog from './Dialog';
import Sheet from './Sheet';
import Popover from './Popover';
import Tooltip from './Tooltip';
import Menu from './Menu';
import ContextMenu from './ContextMenu';
import CommandPalette from './CommandPalette';
import ToastRegion from './ToastRegion';
import Alert from './Alert';
import ProgressBar from './ProgressBar';
import ProgressCircle from './ProgressCircle';
import Meter from './Meter';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';
import Tabs from './Tabs';
import TabBar from './TabBar';
import Sidebar from './Sidebar';
import NavBar from './NavBar';
import Breadcrumbs from './Breadcrumbs';
import Pagination from './Pagination';
import Toolbar from './Toolbar';
import Steps from './Steps';
import Link from './Link';
import Table from './Table';
import List from './List';
import Tree from './Tree';
import Card from './Card';
import Accordion from './Accordion';
import Avatar from './Avatar';
import AvatarGroup from './AvatarGroup';
import Badge from './Badge';
import TagGroup from './TagGroup';
import Separator from './Separator';

export const demos: Record<
  ComponentName | (typeof layoutPrimitives)[number] | (typeof coreOnly)[number] | (typeof examples)[number] | (typeof docPages)[number],
  ComponentType
> = {
  AppShell,
  ColorSchemeToggle,
  CodeBlock,
  BulletList,
  DescriptionList,
  Disclosure,
  FileField,
  HeadingGroup,
  Stat,
  Timeline,
  Masthead,
  Footer,
  GettingStarted,
  AiTools,
  Theming,
  LayoutGuide,
  ThemeAuthoring,
  Themes,
  Types,
  Mail,
  LayoutRules,
  Workspace,
  Box,
  Row,
  Column,
  Grid,
  Spacer,
  Container,
  Surface,
  Text,
  Heading,
  Button,
  IconButton,
  ToggleButton,
  Fab,
  SegmentedControl,
  Switch,
  Checkbox,
  CheckboxGroup,
  RadioGroup,
  Slider,
  TextField,
  SearchField,
  NumberField,
  OtpField,
  TagField,
  Select,
  ComboBox,
  DatePicker,
  DateRangePicker,
  Calendar,
  TimeField,
  ColorPicker,
  Dialog,
  Sheet,
  Popover,
  Tooltip,
  Menu,
  ContextMenu,
  CommandPalette,
  ToastRegion,
  Alert,
  ProgressBar,
  ProgressCircle,
  Meter,
  Skeleton,
  EmptyState,
  Tabs,
  TabBar,
  Sidebar,
  NavBar,
  Breadcrumbs,
  Pagination,
  Toolbar,
  Steps,
  Link,
  Table,
  List,
  Tree,
  Card,
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  TagGroup,
  Separator,
};
